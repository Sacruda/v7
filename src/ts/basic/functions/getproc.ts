import { Stack } from "$ts/env";
import type { BasicLang } from "$types/system/basic";

export const GetprocFn = (() => async (val, interpreter) => {
  const process = Stack.getProcess(+val);

  return process ? interpreter.refify(process) : "";
}) satisfies BasicLang.TerminalBuiltinFn;
