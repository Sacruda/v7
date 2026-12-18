import type { BasicLang } from "$types/system/basic";

export const InputFn = (() =>
  async (val, interpreter, [prompt, conceil]) => {
    interpreter.sendToStdout("\n");

    return await interpreter.getFromStdin(interpreter.replaceRefsWithValues(`${prompt}`), !!conceil);
  }) satisfies BasicLang.TerminalBuiltinFn;
