import { Env } from "$ts/env";
import { tryJsonStringify } from "$ts/util/json";
import type { BasicLang } from "$types/system/basic";

export const EnvFn = (() => (val) => {
  const value = Env.get(val) ?? "";

  return typeof value === "object" ? tryJsonStringify(value, 0) : `${value}`;
}) satisfies BasicLang.TerminalBuiltinFn;
