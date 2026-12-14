import type { LoginAppRuntime } from "$apps/core/loginapp/runtime";
import type { NewLoginAppRuntime } from "$apps/core/newloginapp/runtime";
import { LoginStatusVariant } from "$apps/core/newloginapp/types";
import ElectronTitleBar from "$lib/ElectronTitleBar.svelte";
import { Daemon, Kernel, Stack } from "$ts/env";
import type { ArcTerminal } from "$ts/terminal";
import { mount } from "svelte";

export const IsElectron = () => !!(window as any)["electron"] && navigator.userAgent.includes("Electron");

function disableRoundedWindow(platform: NodeJS.Platform, disableRounding: boolean) {
  if (platform === "win32") {
    if (disableRounding) {
      document.body.classList.remove("rounded");
    } else {
      document.body.classList.add("rounded");
    }
  }
}

function hideTitleBar(titlebar: HTMLDivElement, hide: boolean) {
  if (hide) {
    titlebar.classList.add("hidden");
  } else {
    titlebar.classList.remove("hidden");
  }
}

export async function handleElectronInit() {
  if (IsElectron()) {
    // inform the electron process that native functions are available.
    electron!.supportIntegration();

    const platform = await electron!.getSystem();

    mount(ElectronTitleBar, { target: document.body });
    const titleBar = document.getElementById("electron-titlebar")! as HTMLDivElement;

    document.body.classList.add("electron-app");
    if (platform === "win32") {
      document.body.classList.add("transparent");
    }

    disableRoundedWindow(platform, false);

    electron!.handleMaximize(async (isMaximized) => {
      disableRoundedWindow(platform, isMaximized);
    });

    electron!.handleFullscreen((isFullscreen) => {
      disableRoundedWindow(platform, isFullscreen);
      hideTitleBar(titleBar, isFullscreen);
    });

    electron!.onPowerOff(async () => {
      const closeButtonQuery = "div.controls button.close";
      const closeButton = titleBar.querySelector(closeButtonQuery) as HTMLButtonElement;
      if (closeButton) {
        closeButton.disabled = true;
      } else {
        console.log(`couldn't find close button with query "${closeButtonQuery}"`);
      }

      if (!Kernel || !Kernel.state) {
        electron!.setCanClose(true);
        electron!.closeWindow();
        return;
      }

      switch (Kernel.state?.currentState) {
        case "desktop":
          await Daemon.power?.shutdown(true);
          break;

        case "boot":
        case "turnedOff":
          electron!.setCanClose(true);
          electron!.closeWindow();
          break;

        case "arcterm":
          function getSubProcesses(parentPid: number) {
            const subProcesses = Stack.getSubProcesses(parentPid);
            for (const [key, val] of subProcesses) {
              if (val.name === "ArcTerminal") {
                (val as ArcTerminal).processLine("exit");
                break;
              }

              getSubProcesses(key);
            }
          }

          getSubProcesses(Kernel.initPid);
          break;

        case "login":
          async function getSubProcessess(parentPid: number) {
            const subProcesses = Stack.getSubProcesses(parentPid);
            for (const [key, val] of subProcesses) {
              if (val.name === "loginApp") {
                const runtime = val as LoginAppRuntime;
                if (runtime.loadingStatus().length === 0) {
                  await runtime.shutdown();
                } else {
                  if (closeButton) {
                    closeButton.disabled = false;
                  }
                }
                break;
              } else if (val.name === "NewLoginApp") {
                const runtime = val as NewLoginAppRuntime;
                if (runtime.Status().variant === LoginStatusVariant.None || !runtime.Status().content) {
                  await runtime.PerformShutdown();
                } else {
                  if (closeButton) {
                    closeButton.disabled = false;
                  }
                }
                break;
              }

              await getSubProcessess(key);
            }
          }

          getSubProcessess(Kernel.initPid);
          break;
        default:
          Kernel.Log("v7-electron", `Couldn't handle state "${Kernel.state?.currentState}"`);
          if (closeButton) {
            closeButton.disabled = false;
          }
          break;
      }
    });
  }
}
