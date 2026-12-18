import type { IBasicCommand } from "$interfaces/basic/IBasicCommand";
import type { Constructs } from "$interfaces/common";
import type { IArcTerminal } from "$interfaces/IArcTerminal";
import type { MaybePromise } from "$types/shared/common";
import { ArcBasicEngine } from "../../ts/basic/engine";

export namespace BasicLang {
  export type Fn = (val: string, interpreter: ArcBasicEngine, args: any[]) => MaybePromise<any>;

  export type StdinCallback = (prompt: string, conceiled?: boolean) => Promise<string> | string;
  export type StdoutCallback = (msg: string) => void;
  export type VariableCallback = () => Promise<any> | any;
  export type TerminalBuiltinFn = (term: IArcTerminal) => Fn;

  export interface BasicStackFrame {
    line: number;
    name: string;
    type: BasicStackFrameType;
  }

  export type BasicStackFrameType = "sub" | "while" | "if" | "engine";

  export interface Config {
    version: string;
    functions?: Record<string, Fn>;
    builtinVariables?: Record<string, VariableCallback>;
    commands?: Constructs<IBasicCommand>[];
    slowdown?: number;
    stdin: StdinCallback;
    stdout: StdoutCallback;
    stderr: StdoutCallback;
    readScriptFile?: (path: string) => Promise<string | undefined>;
    debug?: boolean;
  }

  export interface SubRoutine {
    start: number;
    end: number;
  }
}
