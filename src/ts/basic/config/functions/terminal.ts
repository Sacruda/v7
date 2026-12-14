import type { IArcTerminal } from "$interfaces/IArcTerminal";
import { EnvFn } from "$ts/basic/functions/env";
import { FsreadFn } from "$ts/basic/functions/fsread";
import { GetprocFn } from "$ts/basic/functions/getproc";
import { HttpFn } from "$ts/basic/functions/http";
import { HttprequestFn } from "$ts/basic/functions/httprequest";
import { InputFn } from "$ts/basic/functions/input";
import { InvokeFn } from "$ts/basic/functions/invoke";
import { KeysFn } from "$ts/basic/functions/keys";
import { KmodFn } from "$ts/basic/functions/kmod";
import { MathFn } from "$ts/basic/functions/math";
import { NowFn } from "$ts/basic/functions/now";
import { PrefFn } from "$ts/basic/functions/pref";
import { TypeofFn } from "$ts/basic/functions/typeof";
import { UuidFn } from "$ts/basic/functions/uuid";

export function BasicTerminalFunctions(term: IArcTerminal) {
  return {
    env: EnvFn(),
    input: InputFn(),
    math: MathFn(),
    fsread: FsreadFn(term),
    uuid: UuidFn(),
    pref: PrefFn(),
    typeof: TypeofFn(),
    now: NowFn(),
    http: HttpFn(),
    httprequest: HttprequestFn(),
    getproc: GetprocFn(),
    invoke: InvokeFn(),
    kmod: KmodFn(),
    keys: KeysFn(),
  };
}
