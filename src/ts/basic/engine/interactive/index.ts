import type { IArcBasicEngine } from "$interfaces/IArcBasicEngine";
import { Process } from "$ts/kernel/mods/stack/process/instance";
import { Sleep } from "$ts/sleep";
import type { BasicLang } from "$types/system/basic";
import { ArcBasicEngine } from "..";
import { REGEXES } from "../regex";

export class BasicInteractive extends Process {
  private EXIT = false;
  StationaryEngine: IArcBasicEngine;
  ProgramEngine?: IArcBasicEngine;
  Config: BasicLang.Config;
  Program: string[] = [];

  //#region LIFECYCLE

  constructor(pid: number, parentPid: number, config: BasicLang.Config) {
    super(pid, parentPid);

    this.StationaryEngine = new ArcBasicEngine("", config, "interactive");
    this.Config = config;

    config.stdout("READY.\n");
  }

  //#endregion

  async ReadLine(): Promise<void> {
    const line = await this.Config.stdin("");
    const match = [...`${line}`.matchAll(REGEXES.INTERACTIVE_LINE)].filter(
      (m) => m.groups?.ln !== undefined && m.groups?.ln !== null
    )[0];

    if (match) {
      const lineNumber = +match.groups!.ln;
      const content = `${match.groups!.code}`.trim();

      this.Program[lineNumber] = content;
      return await this.ReadLine();
    }

    await this.ParseInteractiveLine(line);
    this.Config.stdout("\n");

    await Sleep(0);

    if (this.EXIT) return;
    return await this.ReadLine();
  }

  private async ParseInteractiveLine(line: string) {
    const builtinHandled = await this.handleBuiltins(line);
    if (builtinHandled) return;

    await this.StationaryEngine.parseLine(line);
    this.StationaryEngine.HALT = false;
  }

  // TEMP
  private async handleBuiltins(line: string): Promise<boolean> {
    switch (line) {
      case "new":
        this.Program = [];
        return true;

      case "list":
        for (let i = 0; i < this.Program.length; i++) {
          if (this.Program[i] === undefined) continue;
          this.Config.stdout(`${i} ${this.Program[i]}\n`);
        }
        return true;

      case "run":
        await this.RunProgram();
        return true;

      case "exit":
        this.EXIT = true;
        return true;
    }

    return false;
  }

  private async RunProgram() {
    this.ProgramEngine = new ArcBasicEngine(
      this.Program.filter(Boolean).join("\n"),
      {
        ...this.Config,
        slowdown: 0,
      },
      "vm"
    );

    await this.ProgramEngine.execute();
  }

  public Interrupt() {
    if (!this.ProgramEngine) return;

    this.Config.stderr(`\nBREAK IN ${this.ProgramEngine?.programCounter ?? 0}\n`);
    this.ProgramEngine?.jumpEnd();
  }
}
