import { SoundBus } from "$ts/env";
import { BasicCommand } from "../engine/command";

export class SoundbusCommand extends BasicCommand {
  static keyword = "soundbus";

  async execute(line: string): Promise<string | undefined> {
    const sound = (await this.interpreter.getStrings(line, true))?.[0] ?? line;
    SoundBus.playSound(this.interpreter.replaceRefsWithValues(sound));
    return;
  }
}
