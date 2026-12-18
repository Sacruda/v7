import type { IArcTerminal } from "$interfaces/IArcTerminal";
import { SacrudaVersion } from "$ts/env";
import { BRRED, RESET } from "$ts/terminal/colors";
import { unescapeEscapeChars } from "$ts/util";
import { arrayBufferToText } from "$ts/util/convert";
import type { BasicLang } from "$types/system/basic";
import { BasicCommandSet } from "./commandset";
import { BasicTerminalFunctions } from "./functions/terminal";
import { BasicBuiltinVariables } from "./variables";

export function ArcTermBasicConfig(term: IArcTerminal): BasicLang.Config {
  return {
    version: SacrudaVersion,
    stdin: async (prompt, conceiled) => (await term.rl?.read(unescapeEscapeChars(prompt), conceiled, false)) ?? "",
    stdout: (msg: string) => {
      term.rl?.write(unescapeEscapeChars(msg));
    },
    stderr: (msg: string) => {
      term.rl?.write(`${BRRED}${msg}${RESET}`);
    },
    functions: BasicTerminalFunctions(term),
    slowdown: 10,
    commands: BasicCommandSet,
    builtinVariables: BasicBuiltinVariables,
    readScriptFile: async (path) => {
      const content = await term.readFile(path);
      return content ? arrayBufferToText(content) : undefined;
    },
  } satisfies BasicLang.Config;
}
