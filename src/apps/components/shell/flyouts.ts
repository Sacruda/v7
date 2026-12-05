import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";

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
      buttonSelector: "button.action-center-button",
      openedStore: runtime.calendarOpened,
    },
    {
      dispatchId: "workspace-manager",
      flyoutSelector: "div.virtual-desktops",
      buttonSelector: "button.workspace-manager-button",
      openedStore: runtime.workspaceManagerOpened,
    },
  ];
}
