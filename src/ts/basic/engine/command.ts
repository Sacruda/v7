import type { IBasicCommand } from "$interfaces/basic/IBasicCommand";
import { ArcBasicEngine } from ".";

export class BasicCommand implements IBasicCommand {
  protected interpreter: ArcBasicEngine;
  static keyword: string;

  constructor(interpreter: ArcBasicEngine) {
    this.interpreter = interpreter;
  }

  async execute(line: string): Promise<string | undefined> {
    return undefined; // undefined = ok status
  }
}
