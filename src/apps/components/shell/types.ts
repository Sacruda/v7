import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";
import type { BooleanStore } from "$types/shared/writable";

// !tpa

export interface QuickSetting {
  isActive: (process: IShellRuntime) => boolean | Promise<boolean>;
  action: (process: IShellRuntime) => any;
  icon: string;
  className?: string;
  caption: string;
}

export interface StartMenuAction {
  caption: string;
  icon: string;
  action: (process: IShellRuntime) => void;
  className?: string;
}

export interface ShellFlyout {
  dispatchId: string;
  flyoutSelector: string;
  buttonSelector: string;
  openedStore: BooleanStore;
  unfocusOnOpen?: boolean;
}

// !endtpa
