import type { ElectronIPC } from "$types/electron";

declare global {
  interface Window {
    __DW_INIT__: boolean;
    __DW_STATUS__: string;
    __DW_READY__: boolean;
  }

  export const electron: ElectronIPC | undefined;
}

export {};
