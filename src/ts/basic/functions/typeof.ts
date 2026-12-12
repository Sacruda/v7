import { tryJsonParse } from "$ts/util/json";
import type { BasicLang } from "$types/system/basic";

export const TypeofFn = (() => (val, _interpreter, args) => {
  return typeof (Array.isArray(args) && args.length ? args[0] : tryJsonParse(val));
}) satisfies BasicLang.TerminalBuiltinFn;
