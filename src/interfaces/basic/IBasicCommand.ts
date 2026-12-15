import type { Constructs } from "$interfaces/common";
import type { ArcBasicEngine } from "$ts/basic/engine";

export interface IBasicCommand {
  execute(line: string): Promise<string | undefined>; // undefined = ok status
}

export interface IBasicCommandConstructor extends Constructs<IBasicCommand, [ArcBasicEngine]> {
  keyword: string;
}
