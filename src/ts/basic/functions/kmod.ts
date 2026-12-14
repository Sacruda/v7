import { Daemon, Kernel } from "$ts/env";
import type { IKernelModule } from "$interfaces/modules/IKernelModule";
import type { BasicLang } from "$types/system/basic";

export const KmodFn = (() => (val, interpreter, args) => {
  if (!Daemon.preferences().globalSettings.basicAllowKmods) {
    interpreter.error(`KMOD: no permission`, true, "kmod(");
    return;
  }

  return interpreter.refify(Kernel.getModule<IKernelModule>(val, true));
}) satisfies BasicLang.TerminalBuiltinFn;
