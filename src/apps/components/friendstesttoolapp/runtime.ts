import type { ICommandResult } from "$interfaces/ICommandResult";
import type { IFriendsTestToolAppRuntime } from "$interfaces/runtimes/IFriendsTestToolAppRuntime";
import type { IFriendsService } from "$interfaces/services/IFriendsService";
import { AppProcess } from "$ts/apps/process";
import { Daemon } from "$ts/env";
import { BTN_OKAY_SUG, MessageBox } from "$ts/util/dialog";
import type { AppProcessData } from "$types/apps/app";
import type { MaybePromise } from "$types/shared/common";
import AddFriend from "./Tabs/AddFriend.svelte";
import List from "./Tabs/List.svelte";
import Online from "./Tabs/Online.svelte";
import ReceivedRequests from "./Tabs/ReceivedRequests.svelte";
import SentRequests from "./Tabs/SentRequests.svelte";

export class FriendsTestToolAppRuntime extends AppProcess implements IFriendsTestToolAppRuntime {
  public get friends() {
    return Daemon.serviceHost?.getService<IFriendsService>("FriendsSvc")!;
  }
  readonly TABS = {
    Online,
    List,
    AddFriend,
    ReceivedRequests,
    SentRequests,
  };
  //#region LIFECYCLE

  constructor(pid: number, parentPid: number, app: AppProcessData) {
    super(pid, parentPid, app);

    this.setSource(__SOURCE__);
  }

  protected async start(): Promise<any> {
    if (!this.friends) return false;
  }

  public async Wrap(cb: () => MaybePromise<ICommandResult>) {
    const result = await cb();

    if (!result.success) {
      MessageBox(
        {
          title: "Error",
          message: result.errorMessage ?? "Unknown failure",
          image: "ErrorIcon",
          buttons: [BTN_OKAY_SUG],
          sound: "arcos.dialog.error",
        },
        this.pid,
        true
      );
    }
  }

  //#endregion
}
