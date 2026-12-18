import type { BasicLang } from "$types/system/basic";
import type { Method } from "axios";

export const HttprequestFn = (() => async (val, engine, args) => {
  const [method, url] = args as [Method, string];

  if (!URL.canParse(url)) {
    engine.error("HTTP: invalid URL", true, "http(");
    return;
  }

  return engine.refify({
    method,
    url,
  });
}) satisfies BasicLang.TerminalBuiltinFn;
