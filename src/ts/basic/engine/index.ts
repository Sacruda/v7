import type { IArcBasicEngine } from "$interfaces/IArcBasicEngine";
import { Log } from "$ts/logging";
import { Sleep } from "$ts/sleep";
import { getItemNameFromPath } from "$ts/util/fs";
import { getJsonHierarchy, setJsonHierarchy } from "$ts/util/hierarchy";
import { tryJsonParse, tryJsonStringify } from "$ts/util/json";
import { UUID } from "$ts/util/uuid";
import { LogLevel } from "$types/shared/logging";
import type { BasicLang } from "$types/system/basic";
import { splitArgsRaw } from "./args";
import { BasicCommand } from "./command";
import { REGEXES, VARGET_FULL, VARGET_STICKY } from "./regex";

function isInsideJsonString(source: string, index: number): boolean {
  let inside = false;

  for (let i = 0; i < index; i++) {
    if (source[i] === "\\" && inside) i++;
    else if (source[i] === '"') inside = !inside;
  }

  return inside;
}

export class ArcBasicEngine implements IArcBasicEngine {
  private readonly YIELD_BUDGET_MS = 12;
  public source: string[];
  private lowerSource: string[];
  private endlingCache = new Map<string, number>();
  private commandIndex = new Map<string, typeof BasicCommand>();
  private spacedCommands: (typeof BasicCommand)[] = [];
  private lastYield = 0;
  public programCounter = 0;
  public jumped = false;
  private variables: Record<string, () => Promise<any>> = {};
  private arrays: Record<string, Array<any>> = {};
  private refs = new Map<string, object>();
  private refIds = new WeakMap<object, string>();
  private stdin: BasicLang.StdinCallback = () => "";
  private stdout: BasicLang.StdoutCallback = () => {};
  private stderr: BasicLang.StdoutCallback = () => {};
  private subroutines: Record<string, BasicLang.SubRoutine> = {};
  private functions: Record<string, BasicLang.Fn> = {};
  private commands: (typeof BasicCommand)[] = [];
  private DEBUG = false;
  private filename: string = "<anonymous>";
  private stackFrames: BasicLang.BasicStackFrame[] = [];
  public HALT = false;
  public version: string;
  public suborigins: number[] = [];
  public slowdown = 0;

  private get EOF() {
    return this.programCounter > this.source.length - 1;
  }

  constructor(source: string, config: BasicLang.Config, filename?: string) {
    this.Log(`Constructing v${config.version}`);

    this.source = source.split("\n").map((s) => s.replaceAll(/[\t\r]/g, "").trim());
    this.lowerSource = this.source.map((s) => s.toLowerCase());
    this.stdin = config.stdin;
    this.stdout = config.stdout;
    this.stderr = config.stderr;
    this.version = config.version;
    this.DEBUG = config.debug ?? false;

    if (filename) this.filename = filename;
    if (config.builtinVariables) this.variables = { ...config.builtinVariables };
    if (config.functions) this.functions = { ...config.functions };
    if (config.commands) this.commands = [...config.commands];
    if (config.slowdown) this.slowdown = config.slowdown;

    this.indexCommands();
    this.lastYield = performance.now();
  }

  private indexCommands() {
    for (const command of this.commands) {
      const keyword = command.keyword.toLowerCase();

      if (/\s/.test(keyword)) this.spacedCommands.push(command);
      else if (!this.commandIndex.has(keyword)) this.commandIndex.set(keyword, command);
    }
  }

  private findCommand(line: string, firstWord: string): typeof BasicCommand | undefined {
    const indexed = this.commandIndex.get(firstWord);
    if (indexed || !this.spacedCommands.length) return indexed;

    const lower = line.toLowerCase();
    return this.spacedCommands.find((c) => {
      const keyword = c.keyword.toLowerCase();
      return lower.startsWith(`${keyword} `) || lower === keyword;
    });
  }

  async throttle() {
    if (this.slowdown > 0) return void (await Sleep(this.slowdown));

    const now = performance.now();
    if (now - this.lastYield < this.YIELD_BUDGET_MS) return;

    await Sleep(0);
    this.lastYield = performance.now();
  }

  //#region UTILS

  private Log(message: string, level = LogLevel.info) {
    Log(`ArcBasicEngine`, message, level);
  }

  private Debug(message: string) {
    if (!this.DEBUG) return;

    this.sendToStderr(`*** DEBUG::${this.programCounter} *** ${message}\n`);
  }

  async getFromStdin(prompt = "", conceiled = false): Promise<string> {
    this.Debug(`getFromStdin`);
    return await this.stdin(prompt, conceiled);
  }

  async sendToStdout(message: string) {
    this.Log(`'${message}' -> stdout`);
    this.stdout(message);
  }

  async sendToStderr(message: string) {
    this.Log(`'${message}' -> stderr`);
    this.stderr(message);
  }

  //#endregion
  //#region EXECUTION

  async execute() {
    if (this.filename) {
      this.captureStackFrame(`[EXECUTE]`, "engine");
    }

    while (!this.EOF) {
      this.jumped = false;
      await this.parseLine(this.source[this.programCounter]);
      if (!this.jumped) this.programCounter++;
    }
  }

  async parseLine(line: string): Promise<void> {
    this.Debug(`parseLine: >>${line}<<`);

    await this.throttle();

    if (this.HALT) return;

    line = line.trim();
    if (!line || line.startsWith("#")) return; // empty line or comment

    const spaceIdx = line.indexOf(" ");
    const firstWord = (spaceIdx < 0 ? line : line.slice(0, spaceIdx)).toLowerCase();
    const command = this.findCommand(line, firstWord);

    if (!command) {
      if (firstWord.startsWith("end")) return;

      if (line.match(REGEXES.FUNCTION)) {
        await this.replaceVariables(line, true, false);
        return;
      }

      return this.error(`unknown command ${line.split(" ")[0].toUpperCase()}`, true);
    }

    const instance = new command(this);
    const value = line.slice(command.keyword.length).trim();
    const result = await instance.execute(value);

    if (result !== undefined) this.error(result, true);
  }

  //#endregion
  //#region VARIABLES

  async getVariable(key: string): Promise<any> {
    this.Debug(`getVariable >>${key}<<`);

    const keyLower = key.toLowerCase();

    if (!this.variables[keyLower]) {
      this.error(`No such variable ${key}`, true, `$${key}`);
      return "";
    }

    const value = await this.variables[keyLower]?.();
    const refId = this.parseRef(value);
    if (refId) return this.getRefValue(refId);

    return value;
  }

  async getVariableRaw(key: string): Promise<string> {
    this.Debug(`getVariableRaw >>${key}<<`);

    const keyLower = key.toLowerCase();

    if (!this.variables[keyLower]) {
      this.error(`No such variable ${key}`, true, `$${key}`);
      return "";
    }

    return await this.variables[keyLower]?.();
  }

  async setVariable(key: string, rawValue: string) {
    this.Debug(`setVariable >>${key}<< '${rawValue}'`);

    if (typeof rawValue !== "string") {
      this.error(`Variable value must be a string`, true, ` = `);
      return;
    }

    const keyLower = key.toLowerCase();
    const value = this.resolveAssigned(await this.replaceVariables(rawValue, true, true));

    if (rawValue.toLowerCase() === "@arr" || Array.isArray(value)) {
      if (this.variables[keyLower]) {
        this.error(`A variable with this name already exists.`, true, key);
        return;
      }

      return this.createArray(key, Array.isArray(value) ? value : []);
    }

    if (this.arrays[keyLower]) {
      this.error(`An array with this name already exists.`, true, key);
      return;
    }

    if (this.isRefable(value)) {
      const ref = this.createRef(value);
      this.variables[keyLower] = async () => `<&${ref}>`;
      return;
    }

    this.variables[keyLower] = async () => value;
  }

  async replaceVariables(input: string, runFunctions = true, assigning = false): Promise<string> {
    this.Debug(`replaceVariables >>${input}<< runFunctions=${runFunctions}`);

    if (!input || typeof input !== "string") return input;
    if (!input.includes("$") && !input.includes("(")) return input;

    if (runFunctions && /^"(.+)"$/.test(input) && input.search(REGEXES.FUNCTION) !== -1) input = input.slice(1, -1);

    const result = await this.evaluate(input, { runFunctions, assigning, argument: false });

    return result;
  }

  private async evaluate(
    source: string,
    mode: { runFunctions: boolean; assigning: boolean; argument: boolean }
  ): Promise<string> {
    const { runFunctions, assigning, argument } = mode;
    const asJson = assigning && /^\s*[\[{]/.test(source);
    const copiesWhole = assigning && VARGET_FULL.test(source.trim());
    const escapeInStrings = asJson || argument;

    let out = "";
    let literalStart = 0;
    let i = 0;

    while (i < source.length) {
      const c = source[i];

      if (c === "$") {
        VARGET_STICKY.lastIndex = i;
        const getter = VARGET_STICKY.exec(source);

        if (getter?.groups?.name) {
          const value = await this.readGetter(getter);
          let text = this.getterText(value);

          if (typeof value === "string" && !this.parseRef(value)) {
            if (escapeInStrings) {
              const json = JSON.stringify(value);
              text = isInsideJsonString(source, i) ? json.slice(1, -1) : asJson ? json : text;
            } else if (copiesWhole) {
              text = JSON.stringify(value);
            }
          }

          out += source.slice(literalStart, i) + text;
          i += getter[0].length;
          literalStart = i;
          continue;
        }
      } else if (runFunctions && /[A-Za-z]/.test(c) && (i === 0 || !/\w/.test(source[i - 1]))) {
        const call = this.matchCall(source, i);

        if (call && call.name.toLowerCase() in this.functions) {
          out += source.slice(literalStart, i) + (await this.callFunction(call.name, call.args));
          i = call.end;
          literalStart = i;
          continue;
        }
      }

      i++;
    }

    return out + source.slice(literalStart);
  }

  private async readGetter(getter: RegExpExecArray | RegExpMatchArray): Promise<any> {
    const { name, idx, hierarchy } = getter.groups ?? {};

    if (idx !== undefined) return this.refify(await this.getFromArray(name, idx));
    if (hierarchy) return await this.getFromObject(name, hierarchy);
    if (!this.variables[name.toLowerCase()] && this.arrays[name.toLowerCase()]) return this.arrays[name.toLowerCase()];

    return await this.getVariableRaw(name);
  }

  private getterText(value: any): string {
    return typeof value === "object" && value !== null ? tryJsonStringify(value, 0) : `${value}`;
  }

  private matchCall(source: string, start: number): { name: string; args: string; end: number } | undefined {
    let nameEnd = start;
    while (nameEnd < source.length && /[A-Za-z]/.test(source[nameEnd])) nameEnd++;

    if (source[nameEnd] !== "(") return undefined;

    let depth = 0;
    let inString = false;

    for (let k = nameEnd; k < source.length; k++) {
      const c = source[k];

      if (inString) {
        if (c === "\\") k++;
        else if (c === '"') inString = false;
      } else if (c === '"') inString = true;
      else if (c === "(") depth++;
      else if (c === ")" && --depth === 0) {
        return { name: source.slice(start, nameEnd), args: source.slice(nameEnd + 1, k), end: k + 1 };
      }
    }

    return undefined;
  }

  private async callFunction(name: string, rawArgs: string): Promise<string> {
    const func = this.functions[name.toLowerCase()];
    const segments = splitArgsRaw(rawArgs);
    const texts: string[] = [];
    const values: any[] = [];

    for (const segment of segments) {
      const lone = segment.trim().match(VARGET_FULL);

      if (lone?.groups?.name) {
        const value = await this.readGetter(lone);

        values.push(value);
        texts.push(this.getterText(value));
        continue;
      }

      const text = await this.evaluate(segment, { runFunctions: true, assigning: false, argument: true });

      values.push(tryJsonParse(text.trim()));
      texts.push(text);
    }

    const joined = texts.join(",");
    const loneString = segments.length === 1 && typeof values[0] === "string" && VARGET_FULL.test(rawArgs.trim());
    const fullVal = loneString ? values[0] : tryJsonParse(joined);
    const args = joined.trim() ? values : [];

    const result = await func(fullVal, this, this.translateRefs(args));

    return result === undefined ? "" : typeof result !== "string" ? tryJsonStringify(result, 0) : result;
  }

  //#endregion
  //#region ARRAYS

  async createArray(key: string, value: any[] = []) {
    this.Debug(`createArray >>${key}<<`);

    this.arrays[key.toLowerCase()] = value;
  }

  async assignToArray(key: string, rawIdx: string, rawValue: string) {
    this.Debug(`assignToArray '${key}'['${rawIdx}'] >>${rawValue}<<`);

    const keyLower = key.toLowerCase();

    if (!this.arrays[keyLower]) {
      this.error(`No such array ${key}`, true, `$${key}`);
      return undefined;
    }

    const value = this.resolveAssigned(await this.replaceVariables(rawValue, true, true));
    const idx = await this.replaceVariables(rawIdx);
    const lowerIdx = idx?.toLowerCase?.() ?? "";

    if (!lowerIdx) {
      this.error(`Invalid array index`, true, `${key}[`);
      return undefined;
    }

    const array = this.arrays[keyLower];

    if (lowerIdx === "+") {
      array.push(value);
      return;
    }

    let position = +lowerIdx;
    if (position < 0) position += array.length;

    if (rawValue.toLowerCase() === "@del") array.splice(position, 1);
    else array[position] = value;
  }

  async getFromArray(key: string, rawIdx: string) {
    this.Debug(`getFromArray >>${key}<< '${rawIdx}'`);

    const array = this.arrays[key.toLowerCase()];

    if (!array) {
      this.error(`No such array ${key}`, true, `$${key}[`);
      return undefined;
    }

    const idx = await this.replaceVariables(rawIdx);
    const lowerIdx = idx?.toLowerCase?.() ?? "";

    if (!lowerIdx) {
      this.error(`Invalid array index`, true, `$${key}[${rawIdx}]`);
      return undefined;
    }

    switch (lowerIdx) {
      case "len":
        return array.length;
      case "+":
        this.error(`Addition index is invalid on an array getter`, true, `[+]`);
        return undefined;
      default:
        const idxInt = +lowerIdx;
        if (idxInt < 0) return array[array.length + idxInt];
        return array[idxInt];
    }
  }

  //#endregion
  //#region OBJECTS

  private readonly UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

  private hasUnsafeKey(hierarchy: string): boolean {
    return `${hierarchy}`.split(".").some((part) => this.UNSAFE_KEYS.has(part));
  }

  private async getObjectVariable(key: string): Promise<Record<string, any> | undefined> {
    let variable = await this.getVariable(key);
    if (typeof variable === "string") variable = tryJsonParse(variable);

    return typeof variable === "object" && variable !== null ? variable : undefined;
  }

  async assignToObject(key: string, rawHierarchy: string, rawValue: string) {
    const variable = await this.getObjectVariable(key);

    if (!variable) return this.error(`Variable not found or not an object`, true, `${key}{`);

    const isDelete = rawValue.toLowerCase() === "@del";
    const hierarchy = await this.replaceVariables(rawHierarchy, true);

    if (this.hasUnsafeKey(hierarchy)) return this.error(`Invalid hierarchy`, true, `${key}{`);

    const resolved = isDelete ? undefined : this.resolveAssigned(await this.replaceVariables(rawValue, true, true));

    setJsonHierarchy(variable, hierarchy, resolved);

    if (!this.parseRef(await this.getVariableRaw(key))) {
      const ref = this.createRef(variable);
      this.variables[key.toLowerCase()] = async () => `<&${ref}>`;
    }
  }

  async getFromObject(key: string, rawHierarchy: string) {
    const variable = await this.getObjectVariable(key);

    if (!variable) return this.error(`Variable not found or not an object`, true, `$${key}{${rawHierarchy}}`);

    const hierarchy = await this.replaceVariables(rawHierarchy, true);

    if (this.hasUnsafeKey(hierarchy)) return this.error(`Invalid hierarchy`, true, `$${key}{${rawHierarchy}}`);

    return this.refify(getJsonHierarchy(variable, hierarchy));
  }

  //#endregion
  //#region REFS

  public isRefable(value: unknown): value is object {
    return (typeof value === "object" && value !== null) || typeof value === "function";
  }

  public refify<T>(value: T): T | string {
    return this.isRefable(value) ? `<&${this.createRef(value)}>` : value;
  }

  public createRef(value: object): string {
    const existing = this.refIds.get(value);
    if (existing && this.refs.has(existing)) return existing;

    const uuid = UUID();
    this.Debug(`createRef >>${uuid}<<`);
    this.refs.set(uuid, value);
    this.refIds.set(value, uuid);

    return uuid;
  }

  public freeRefValue(id: string) {
    this.Debug(`freeRefValue >>${id}<<`);

    const value = this.refs.get(id);
    if (value) this.refIds.delete(value);

    this.refs.delete(id);
  }

  public getRefValue(id: string): object | undefined {
    this.Debug(`getRefValue >>${id}<<`);

    if (!this.refs.has(id)) {
      void this.error(`Invalid ref`, true, `<&${id}>`);
      return undefined;
    }

    return this.refs.get(id);
  }

  public parseRef(input: unknown): string | undefined {
    if (typeof input !== "string") return undefined;

    return input.match(REGEXES.REFFULL)?.groups?.id;
  }

  public getRefValueFromCode(input: unknown): object | undefined {
    this.Debug(`getRefValueFromCode >>${input}<<`);

    const id = this.parseRef(input);

    return id ? this.getRefValue(id) : undefined;
  }

  public replaceRefsWithValues(input: string): string {
    this.Debug(`replaceRefsWithValues >>${input}<<`);

    if (typeof input !== "string") return input;

    return input.replace(REGEXES.REF, (placeholder, ...rest) => {
      const ref = this.refs.get(rest.at(-1)?.id);

      if (ref === undefined) return placeholder;

      try {
        return JSON.stringify(ref) ?? placeholder;
      } catch {
        return placeholder;
      }
    });
  }

  public getRefIds(input: string): string[] {
    this.Debug(`getRefIds >>${input}<<`);

    return [...`${input}`.matchAll(REGEXES.REF)].map((m) => m.groups?.id).filter((id): id is string => !!id);
  }

  public translateRefs(args: any[]): any[] {
    this.Debug(`translateRefs for ${args?.length}`);

    return args.map((arg) => {
      const id = this.parseRef(arg);
      if (id) return this.getRefValue(id);

      return typeof arg === "string" && arg.includes("<&") ? this.replaceRefsWithValues(arg) : arg;
    });
  }

  private resolveAssigned(replaced: any): any {
    if (typeof replaced !== "string") return replaced;

    const id = this.parseRef(replaced);
    if (id) return this.getRefValue(id);

    const value = tryJsonParse(replaced);
    if (typeof value !== "string" || !this.getRefIds(value).length) return value;

    return tryJsonParse(this.replaceRefsWithValues(value));
  }

  //#endregion
  //#region SUBROUTINES

  async createSubRoutine(name: string, startIdx: number = this.programCounter) {
    this.Debug(`createSubRoutine >>${name}<< startIdx=${startIdx}`);

    const endIdx = await this.findNextEndling("sub", startIdx);
    if (!endIdx) return;

    this.subroutines[name.toLowerCase()] = {
      start: startIdx + 1,
      end: endIdx - 1,
    };
    return endIdx + 1; // AFTER endsub
  }

  async goSubroutine(name: string) {
    this.Debug(`goSubroutine >>${name}<<`);
    this.captureStackFrame(name, "sub");

    const sub = this.subroutines[name.toLowerCase()];
    if (!sub) return await this.error(`SUB ${name}?`, true, name);

    this.suborigins.push(this.programCounter + 1); // AFTER gosub command
    this.jump(sub.start);
  }

  async returnFromSubroutine() {
    this.Debug(`returnFromSubroutine`);

    const returnTo = this.suborigins.pop();
    if (returnTo === undefined) return await this.error(`RETURN without GOSUB`, true);

    this.jump(returnTo);
  }

  //#endregion
  //#region PARSING

  async getStrings(input: string, replaceVars = false): Promise<string[]> {
    this.Debug(`getStrings >>${input}<< replaceVars=${replaceVars}`);

    const strings = [...input.matchAll(REGEXES.STRING)].map((s) => (s.groups?.str || "").replaceAll('\\"', '"'));

    if (!strings.length) strings.push(input);

    if (!replaceVars) return strings;

    return await Promise.all(strings.map((s) => this.replaceVariables(s)));
  }

  private splitExpression(input: string): { left: string; mode: string; right: string } | undefined {
    const operator = /^ (EQ|NEQ|GTE|LTE|GT|LT) /i;
    let inQuote = false;

    for (let i = 0; i < input.length; i++) {
      if (input[i] === '"') inQuote = !inQuote;
      if (inQuote || input[i] !== " " || i === 0) continue;

      const found = input.slice(i).match(operator);
      if (!found) continue;

      const right = input.slice(i + found[0].length);
      if (!right) continue;

      return { left: input.slice(0, i), mode: found[1], right };
    }

    const loose = input.match(REGEXES.DUALEXPR)?.groups;
    return loose ? { left: loose.left, mode: loose.mode, right: loose.right } : undefined;
  }

  async expression(input: string) {
    this.Debug(`expression >>${input}<<`);

    const split = this.splitExpression(input);

    if (!split) return !!tryJsonParse(await this.replaceVariables(input));

    const { left: rawLeft, mode, right: rawRight } = split;
    const left = tryJsonParse(await this.replaceVariables(rawLeft));
    const right = tryJsonParse(await this.replaceVariables(rawRight));

    const toNumber = (v: any): number | undefined => {
      if (typeof v === "number") return v;
      if (typeof v !== "string" || !v.trim()) return undefined;

      const n = Number(v);
      return Number.isFinite(n) ? n : undefined;
    };
    const leftNum = toNumber(left);
    const rightNum = toNumber(right);
    const numeric = leftNum !== undefined && rightNum !== undefined;
    const [l, r] = numeric ? [leftNum, rightNum] : [left, right];

    switch (mode.toUpperCase()) {
      case "EQ":
        return left == right;
      case "GT":
        return l > r;
      case "LT":
        return l < r;
      case "GTE":
        return l >= r;
      case "LTE":
        return l <= r;
      case "NEQ":
        return left != right;
    }

    await this.error(`Unknown expression '${mode}'`, true, mode);
    return false;
  }

  //#endregion
  //#region JUMPING

  async findNextEndling(endling: string, startIdx = this.programCounter): Promise<number | undefined> {
    this.Debug(`findNextEndling >>${endling}<< startIdx=${startIdx}`);

    const keyword = endling.toLowerCase();
    const cacheKey = `${keyword}:${startIdx}`;
    const cached = this.endlingCache.get(cacheKey);

    if (cached !== undefined) return cached;

    const endKeyword = `end${keyword}`;
    const opensBlock = (lower: string) => {
      if (!lower.startsWith(`${keyword} `) && lower !== keyword) return false;
      if (keyword === "if") return /\sthen$/.test(lower);
      if (keyword === "while") return /\sdo$/.test(lower);
      return true;
    };

    let depth = 0;
    let idx = -1;

    for (let i = 0; i < this.lowerSource.length - startIdx; i++) {
      const lower = this.lowerSource[startIdx + i];

      if (!lower || lower.startsWith("#")) continue;

      if (opensBlock(lower)) {
        depth++;
      } else if (lower.startsWith(endKeyword)) {
        depth--;

        if (depth <= 0) {
          idx = i;
          break;
        }
      }
    }

    if (idx <= 0) {
      await this.error(`Expected ${endKeyword.toUpperCase()}`, true);
      return undefined;
    }

    const endlingIdx = startIdx + idx;
    this.endlingCache.set(cacheKey, endlingIdx);

    this.Debug(`findNextEndling: RESULT ${endlingIdx} >>${this.source[endlingIdx]}<<`);
    return endlingIdx;
  }

  jump(idx: number) {
    this.Debug(`jump >>${idx}<<`);

    this.jumped = true;
    this.programCounter = idx;
  }

  jumpEnd() {
    this.Debug(`jumpEnd`);

    this.HALT = true;
    this.jump(this.source.length);
  }

  //#endregion
  //#region ERROR HANDLING

  async error(message: string, exit = false, columnIndexHint?: string) {
    this.Debug(`error: >>${message}<< exit=${exit}`);
    if (exit) this.jumped = true;

    this.variables["err"] = async () => message;

    if (exit) {
      this.HALT = true;
      const line = this.source[this.programCounter];
      const lineNumber = `${this.programCounter + 1}`;
      const columnNumber = Math.max(columnIndexHint ? (line?.toLowerCase().indexOf(columnIndexHint.toLowerCase()) ?? 0) : 0, 0);
      const linePrefix = " ".repeat(lineNumber.length) + "  ║  ";
      const leftOffset = " ".repeat(columnNumber);

      if (line) {
        this.sendToStderr(`\n`);
      }

      this.sendToStderr(`Error in ${this.filename}:${lineNumber}:${columnNumber} - ${message}\n`);

      if (line) {
        this.sendToStderr(`\n${linePrefix}`);
        this.sendToStderr(`\n ${lineNumber} ║  ${line}`);
        this.sendToStderr(`\n${linePrefix}${leftOffset}│`);
        this.sendToStderr(`\n${linePrefix}${leftOffset}└─ ${message} (${lineNumber}:${columnNumber})`);
        this.sendToStderr(`\n`);
      }

      for (const { name, line, type } of this.stackFrames.reverse()) {
        this.sendToStderr(`\n  at ${type} ${name} (line ${line + 1})`);
      }

      this.sendToStderr(`\n`);
      this.jumpEnd();
    }
  }

  captureStackFrame(name: string, type: BasicLang.BasicStackFrameType) {
    if (this.stackFrames.length > 20) this.stackFrames.shift();

    this.stackFrames.push({
      line: this.programCounter,
      name,
      type,
    });
  }

  //#endregion

  static async FromSource(relativePath: string, config: BasicLang.Config) {
    if (!config.readScriptFile) {
      throw new Error("readScriptFile is not configured.");
    }

    const contents = await config.readScriptFile(relativePath);
    if (!contents) throw new Error("Failed to read file");

    return new ArcBasicEngine(contents, config, getItemNameFromPath(relativePath));
  }
}
