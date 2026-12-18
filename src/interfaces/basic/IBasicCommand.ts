import type { Constructs } from "$interfaces/common";
import type { IArcBasicEngine } from "$interfaces/IArcBasicEngine";

export interface IBasicCommand {
  execute(line: string): Promise<string | undefined>; // undefined = ok status
}

export interface IBasicCommandConstructor extends Constructs<IBasicCommand, [IArcBasicEngine]> {
  keyword: string;
}
