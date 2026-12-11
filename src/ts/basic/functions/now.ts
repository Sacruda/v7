import type { BasicLang } from "$types/system/basic";

export const NowFn = (() => async () => {
  return Date.now();
}) satisfies BasicLang.TerminalBuiltinFn;
