import { toForm } from "$ts/util/form";
import { tryJsonParse } from "$ts/util/json";
import type { BasicLang } from "$types/system/basic";
import type { Method, ResponseType } from "axios";
import axios from "axios";

export const HttpFn = (() => async (val, engine, args) => {
  const [method, url, body, auth, form, type] = args as [Method, string, Record<string, string>, string, boolean, ResponseType];

  if (!URL.canParse(url)) {
    engine.error("HTTP: invalid URL", true, "http(");
    return;
  }

  try {
    console.log({
      data: body ? (form ? toForm(body) : body) : undefined,
      method,
      url,
      headers: {
        Authorization: auth || "",
      },
      responseType: type,
    });
    const response = await axios.request({
      data: body ? (form ? toForm(body) : body) : undefined,
      method,
      url,
      headers: {
        Authorization: auth || "",
      },
      responseType: type,
    });

    return tryJsonParse(response.data);
  } catch (e) {
    engine.error(`HTTP: call failed catastrophically: ${e}`, true, "http(");
  }
}) satisfies BasicLang.TerminalBuiltinFn;
