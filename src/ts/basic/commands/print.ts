import { BasicCommand } from "../engine/command";

export class PrintCommand extends BasicCommand {
  static keyword: string = "print";

  async execute(line: string): Promise<string | undefined> {
    const strings = await this.interpreter.getStrings(line, false);

    const output = (await Promise.all(strings.map(async (s) => await this.interpreter.replaceVariables(s)))).join(" ");

    if (this.interpreter.HALT) return undefined; // substituting a variable failed

    await this.interpreter.sendToStdout(this.interpreter.replaceRefsWithValues(output));

    return undefined;
  }
}
