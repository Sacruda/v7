import type { IArcTerminal } from "$interfaces/IArcTerminal";
import { ArcTermBasicConfig } from "$ts/basic/config/term";
import { ArcBasicEngine } from "$ts/basic/engine";
import { BasicInteractive } from "$ts/basic/engine/interactive";
import { Stack } from "$ts/env";
import type { Arguments } from "$types/terminal";
import { TerminalProcess } from "../process";

export class BasicCommand extends TerminalProcess {
  static keyword = "basic";
  static description = "Run ArcBasic code in the terminal";
  static allowInterrupt = true;
  private engine?: ArcBasicEngine;

  //#region LIFECYCLE

  protected async main(term: IArcTerminal, flags: Arguments, argv: string[]): Promise<number> {
    const filename = argv.join(" ");
    const config = {
      ...ArcTermBasicConfig(term),
      debug: !!flags.debug,
      slowdown:
        Number.isFinite(+flags.slowdown) && flags.slowdown !== true && flags.slowdown !== "" ? Math.max(+flags.slowdown, 0) : 10,
    };

    if (!filename) {
      const interactive = await Stack.spawn(BasicInteractive, undefined, undefined, this.parentPid, config);
      term.rl?.setCtrlCHandler(() => interactive?.Interrupt());
      await interactive?.ReadLine();

      interactive?.killSelf();

      return 0;
    }

    this.engine = await ArcBasicEngine.FromSource(filename, config);

    this.rl?.println("");
    await this.engine.execute();
    this.rl?.println("");

    if (!this._disposed) return 0;

    // Keep going until interrupted by Ctrl+C
    return await new Promise<number>((r) => {
      if (this._disposed) r(0);
    });
  }

  async stop() {
    this.engine?.jumpEnd();
  }

  //#endregion
}
