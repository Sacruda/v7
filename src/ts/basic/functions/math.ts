import type { BasicLang } from "$types/system/basic";
import { evaluate } from "mathjs";

export const MathFn = (() => async (val, interpreter) => {
  const expression = `${val ?? ""}`.trim();

  if (!expression) {
    await interpreter.error("MATH() needs an expression", true, "math(");
    return "";
  }

  try {
    return `${evaluate(expression)}`;
  } catch (e) {
    await interpreter.error(`MATH(): ${(e as Error)?.message ?? e}`, true, "math(");
    return "";
  }
}) satisfies BasicLang.TerminalBuiltinFn;
