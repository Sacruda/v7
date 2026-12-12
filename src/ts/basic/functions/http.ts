import { toForm } from "$ts/util/form";
import { tryJsonParse } from "$ts/util/json";
import type { BasicLang } from "$types/system/basic";
import type { Method, ResponseType } from "axios";
import axios from "axios";

export const HttpFn = (() => async (val, engine, args) => {
  const [options] = args as [
    { method: Method; url: string; responseType: ResponseType; auth?: string; body?: any; bodyIsFormData: boolean },
  ];

  if (!URL.canParse(options.url)) {
    engine.error("HTTP: invalid URL", true, "http(");
    return;
  }

  try {
    const response = await axios.request({
      data: options.body ? (options.bodyIsFormData ? toForm(options.body) : options.body) : undefined,
      method: options.method,
      url: options.url,
      headers: {
        Authorization: options.auth || "",
      },
      responseType: options.responseType,
    });

    return tryJsonParse(response.data);
  } catch (e) {
    engine.error(`HTTP: call failed catastrophically: ${e}`, true, "http(");
  }
}) satisfies BasicLang.TerminalBuiltinFn;
