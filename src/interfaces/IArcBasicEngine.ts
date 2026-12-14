import type { BasicLang } from "$types/system/basic";
import type { Constructs } from "./common";

export interface IArcBasicEngine {
  source: string[];
  programCounter: number;
  jumped: boolean;
  HALT: boolean;
  version: string;
  suborigins: number[];
  slowdown: number;

  throttle(): Promise<void>;
  getFromStdin(prompt?: string, conceiled?: boolean): Promise<string>;
  sendToStdout(message: string): Promise<void>;
  sendToStderr(message: string): Promise<void>;

  execute(): Promise<void>;
  parseLine(line: string): Promise<void>;

  getVariable(key: string): Promise<any>;
  getVariableRaw(key: string): Promise<string>;
  setVariable(key: string, rawValue: string): Promise<void>;
  replaceVariables(input: string, runFunctions?: boolean, assigning?: boolean): Promise<string>;

  createArray(key: string, value?: any[]): Promise<void>;
  assignToArray(key: string, rawIdx: string, rawValue: string): Promise<void>;
  getFromArray(key: string, rawIdx: string): Promise<any>;

  assignToObject(key: string, rawHierarchy: string, rawValue: string): Promise<void>;
  getFromObject(key: string, rawHierarchy: string): Promise<any>;

  isRefable(value: unknown): value is object;
  refify<T>(value: T): T | string;
  createRef(value: object): string;
  freeRefValue(id: string): void;
  getRefValue(id: string): object | undefined;
  parseRef(input: unknown): string | undefined;
  getRefValueFromCode(input: unknown): object | undefined;
  replaceRefsWithValues(input: string): string;
  getRefIds(input: string): string[];
  translateRefs(args: any[]): any[];

  createSubRoutine(name: string, startIdx?: number): void;
  goSubroutine(name: string): Promise<void>;
  returnFromSubroutine(): Promise<void>;

  getStrings(input: string, replaceVars?: boolean): Promise<string[]>;
  expression(input: string): Promise<boolean>;

  findNextEndling(endling: string, startIdx?: number): Promise<number | undefined>;
  jump(idx: number): void;
  jumpEnd(): void;

  error(message: string, exit?: boolean, columnIndexHint?: string): Promise<void>;
  captureStackFrame(name: string, type: BasicLang.BasicStackFrameType): void;
}

export interface IArcBasicEngineConstructor extends Constructs<IArcBasicEngine, [string, BasicLang.Config, string?]> {
  FromSource(relativePath: string, config: BasicLang.Config): Promise<IArcBasicEngine>;
}
