import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";
import type { ShellFlyout } from "./types";

export function ShellFlyouts(runtime: IShellRuntime) {
  return [
    {
      dispatchId: "start-menu",
      flyoutSelector: "div.startmenu",
      buttonSelector: "button.start-button",
      openedStore: runtime.startMenuOpened,
      unfocusOnOpen: true,
    },
    {
      dispatchId: "action-center",
      flyoutSelector: "div.actioncenter",
      buttonSelector: "button.action-center-button",
      openedStore: runtime.actionCenterOpened,
      unfocusOnOpen: true,
    },
    {
      dispatchId: "calendar",
      flyoutSelector: "div.calendar-popup",
      buttonSelector: "button.clock-button",
      openedStore: runtime.calendarOpened,
    },
    {
      dispatchId: "workspace-manager",
      flyoutSelector: "div.virtual-desktops",
      buttonSelector: "button.workspace-manager-button",
      openedStore: runtime.workspaceManagerOpened,
    },
    {
      dispatchId: "control-center",
      flyoutSelector: "div.control-center-popup",
      buttonSelector: "button.status-area-button",
      openedStore: runtime.controlCenterOpened,
    },
  ] satisfies ShellFlyout[];
}
