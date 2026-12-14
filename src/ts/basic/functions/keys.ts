import type { BasicLang } from "$types/system/basic";

export const KeysFn = (() => (_, interpreter, args) => {
  const [obj] = args as [object];

  return interpreter.refify(Object.keys(obj));
}) satisfies BasicLang.TerminalBuiltinFn;
