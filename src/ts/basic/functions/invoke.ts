import type { BasicLang } from "$types/system/basic";

export const InvokeFn = (() => async (val, interpreter, args) => {
  const [obj, fn, ...fnArgs] = args as [unknown, unknown, ...any[]];

  if (!interpreter.isRefable(obj)) {
    await interpreter.error("INVOKE() needs a ref as its first argument", true, "invoke(");
    return;
  }

  if (typeof fn !== "string") {
    await interpreter.error("INVOKE() needs a method name as its second argument", true, "invoke(");
    return;
  }

  const fnBody = (obj as Record<string, unknown>)[fn];
  const alwaysBlocked = fn === "constructor" || fn === "__proto__" || fn === "prototype";
  const inheritedFromObject = fn in Object.prototype && fnBody === (Object.prototype as Record<string, unknown>)[fn];

  if (alwaysBlocked || inheritedFromObject) {
    await interpreter.error(`INVOKE() can't call '${fn}'`, true, "invoke(");
    return;
  }

  if (typeof fnBody !== "function") {
    await interpreter.error(`INVOKE() on non-function '${fn}'`, true, "invoke(");
    return;
  }

  try {
    const result = await fnBody.apply(obj, fnArgs);
    return result === undefined ? "" : interpreter.refify(result);
  } catch (e) {
    await interpreter.error(`${e}`, true, "invoke(");
  }
}) satisfies BasicLang.TerminalBuiltinFn;
