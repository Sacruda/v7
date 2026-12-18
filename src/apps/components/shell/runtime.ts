import type { IAppProcess } from "$interfaces/IAppProcess";
import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";
import type { IArcFindService } from "$interfaces/services/IArcFindService";
import type { ITrayHostService } from "$interfaces/services/ITrayHostService";
import { AppProcess } from "$ts/apps/process";
import { Daemon, Env, Fs, Stack, SysDispatch } from "$ts/env";
import { ProcessesHelper } from "$ts/helpers/processes";
import { UserPaths } from "$ts/user/store";
import { Store } from "$ts/writable";
import type { AppContextMenu } from "$types/apps";
import type { AppKeyboardCombinations } from "$types/apps/accelerator";
import type { AppProcessData } from "$types/apps/app";
import { LogLevel } from "$types/shared/logging";
import type { RecursiveDirectoryReadReturn } from "$types/system/fs";
import { ShellAccelerators } from "./accelerators";
import { ShellContextMenu } from "./context";
import { ShellFlyouts } from "./flyouts";
import type { ShellFlyout } from "./types";

export class ShellRuntime extends AppProcess implements IShellRuntime {
  public startMenuOpened = Store<boolean>(false);
  public actionCenterOpened = Store<boolean>(false);
  public controlCenterOpened = Store<boolean>(false);
  public workspaceManagerOpened = Store<boolean>(false);
  public calendarOpened = Store<boolean>(false);
  public stackBusy = Store<boolean>(false);
  public FullscreenCount = Store<Record<string, Set<number>>>({});
  public openedTrayPopup = Store<string>();
  public STARTMENU_FOLDER = UserPaths.StartMenu;
  public StartMenuContents = Store<RecursiveDirectoryReadReturn>();
  public selectedAppGroup = Store<string>("");

  override contextMenu: AppContextMenu = ShellContextMenu(this);
  override acceleratorStore: AppKeyboardCombinations = ShellAccelerators(this);
  private readonly SHELL_FLYOUTS: ShellFlyout[] = ShellFlyouts(this);

  public get trayHost() {
    return Daemon.serviceHost?.getService<ITrayHostService>("TrayHostSvc");
  }

  public get arcFind() {
    return Daemon.serviceHost?.getService<IArcFindService>("SacrudaSearchSvc");
  }

  //#region LIFECYCLE

  constructor(pid: number, parentPid: number, app: AppProcessData) {
    super(pid, parentPid, app);

    this.setSource(__SOURCE__);
  }

  async start() {
    if (Stack.getProcess(+Env.get("shell_pid"))) return false;

    Env.set("shell_pid", this.pid); // Set the shell PID

    SysDispatch.subscribe("stack-busy", () => this.stackBusy.set(true)); // Subscribe to stack-busy
    SysDispatch.subscribe("stack-not-busy", () => this.stackBusy.set(false)); // Subscribe to stack-not-busy
    SysDispatch.subscribe("window-fullscreen", () => this.updateFullscreenCount());
    SysDispatch.subscribe("window-unfullscreen", () => this.updateFullscreenCount());
    SysDispatch.subscribe("window-minimize", () => this.updateFullscreenCount());
    SysDispatch.subscribe("window-unminimize", () => this.updateFullscreenCount());
    SysDispatch.subscribe("tray-icon-dispose", () => this.openedTrayPopup.set(""));
    SysDispatch.subscribe("startmenu-refresh", () => {
      this.refreshStartMenu();
    });
  }

  async render() {
    await Daemon.WaitForInitComplete(this.app.id);

    for (const flyout of this.SHELL_FLYOUTS) {
      this.registerShellFlyout(flyout);
    }

    Daemon?.checks?.checkReducedMotion();
    this.assignTrayPopupEvents();
    this.startMenuOpened.subscribe((v) => {
      if (!v) {
        this.arcFind?.searchQuery.set(""); // Remove search query on close
        this.selectedAppGroup.set(""); // Remove selected app group on close
      } else {
        Stack.renderer?.focusedPid.set(-1); // Unfocus window on start menu invocation
      }
    });
  }

  private registerShellFlyout(flyoutInfo: ShellFlyout) {
    this.Log(`registerShellFlyout: ${flyoutInfo.dispatchId}, ${flyoutInfo.flyoutSelector}, ${flyoutInfo.buttonSelector}`);

    const flyout = document.querySelector(`#arcShell ${flyoutInfo.flyoutSelector}`);
    const button = document.querySelector(`#arcShell ${flyoutInfo.buttonSelector}`);
    const contextMenu = document.querySelector("#contextMenu div.context-menu");

    if (!flyout || !button)
      throw new Error(
        `ArcShell: ${flyoutInfo.dispatchId}: failed to select flyout- or button element: flyout=${!!flyout} button=${!!button}`
      );

    document.addEventListener("click", (e: MouseEvent) => {
      const composed = e.composedPath();

      if (!composed.includes(flyout) && !composed.includes(button) && !composed.includes(contextMenu!)) {
        flyoutInfo.openedStore.set(false);
      }
    });

    this.dispatch.subscribe(`open-${flyoutInfo.dispatchId}`, () => flyoutInfo.openedStore.set(true));
    this.dispatch.subscribe(`close-${flyoutInfo.dispatchId}`, () => flyoutInfo.openedStore.set(false));

    if (flyoutInfo.unfocusOnOpen) {
      flyoutInfo.openedStore.subscribe((v) => v && Stack.renderer?.focusedPid.set(-1));
    }
  }

  private assignTrayPopupEvents() {
    document.body.addEventListener("click", (e) => {
      const systemTray = document.querySelector("#arcShell div.tray-icons");
      const contextMenu = document.querySelector("#contextMenu div.context-menu");
      const composed = e.composedPath();

      if ((!systemTray || !composed.includes(systemTray)) && (!contextMenu || !composed.includes(contextMenu!))) {
        this.openedTrayPopup.set("");
      }
    });
  }

  async stop() {
    Env.delete("shell_pid");
    return true;
  }

  //#endregion
  //#region PINNING

  async pinApp(appId: string) {
    this.Log(`Pinning ${appId}`);

    const app = this.appStore()?.getAppSynchronous(appId);

    if (!app) return;

    this.userPreferences.update((v) => {
      if (v.pinnedApps.includes(appId)) return v;

      v.pinnedApps.push(appId);

      return v;
    });
  }

  unpinApp(appId: string) {
    this.Log(`Unpinning ${appId}`);

    this.userPreferences.update((v) => {
      if (!v.pinnedApps.includes(appId)) return v;

      v.pinnedApps.splice(v.pinnedApps.indexOf(appId), 1);

      return v;
    });
  }

  public async refreshStartMenu(): Promise<void> {
    try {
      const tree = await Fs.tree(this.STARTMENU_FOLDER);

      if (!tree?.files?.length && !tree?.dirs?.length) {
        await Daemon?.appreg?.updateStartMenuFolder(); // Populate it if there's no content

        return; // Don't try again here because this method will be reinvoked by dispatch
      }

      this.StartMenuContents.set(tree);
    } catch (e) {
      this.Log(`Start menu refresh failed: ${e}`, LogLevel.warning);
    }
  }

  async exit() {
    this.startMenuOpened.set(false); // First close the start menu
    await this.spawnOverlayApp("ExitApp", this.pid); // Then spawn the exit overlay
  }

  updateFullscreenCount() {
    const fullscreenCount: Record<string, Set<number>> = {};
    const procs: Record<number, IAppProcess> = Object.fromEntries(
      ([...Stack.store()] as [number, IAppProcess][]).filter(([_, proc]) => ProcessesHelper.IsAnyGraphicalAppProcess(proc))
    );
    const preferences = this.userPreferences();

    for (const workspace of preferences.workspaces.desktops) {
      fullscreenCount[workspace.uuid] = new Set(
        Object.values(procs)
          .filter((proc) => {
            const window = proc.getWindow();
            if (!window) return false;
            if (proc.app.desktop !== workspace.uuid || proc._disposed) return false;

            return window.classList.contains("fullscreen") && !window.classList.contains("minimized");
          })
          .map((proc) => proc.pid)
      );
    }

    this.FullscreenCount.set(fullscreenCount);
  }
}
