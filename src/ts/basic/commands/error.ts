import { BasicCommand } from "../engine/command";

export class ErrorCommand extends BasicCommand {
  static keyword = "error";

  async execute(line: string): Promise<string | undefined> {
    const strings = await this.interpreter.getStrings(line, true);
    const message = this.interpreter.replaceRefsWithValues(strings[0]);
    await this.interpreter.error(message, true, strings[0]);
    return;
  }
}
