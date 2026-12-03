import type { IServiceHost } from "$interfaces/IServiceHost";
import type { IFriendsConnector } from "$interfaces/modules/server/IFriendsConnector";
import type { IFriendsService } from "$interfaces/services/IFriendsService";
import type { IGlobalDispatch } from "$interfaces/services/IGlobalDispatch";
import { Daemon } from "$ts/env";
import { BaseService } from "$ts/servicehost/base";
import { Store } from "$ts/writable";
import type { Service } from "$types/services/service";
import { LogLevel } from "$types/shared/logging";
import { type FriendRequestListItem, FriendRequestStatus, type FriendClientListItem } from "$types/user/friends";
import { DispatchEvents } from "../GlobalDispatch/store";

export class FriendsService extends BaseService implements IFriendsService {
  get #connector() {
    return this.GetConnector<IFriendsConnector>("FriendsConnector")!;
  }

  get #globalDispatch() {
    return Daemon.serviceHost?.getService<IGlobalDispatch>("GlobalDispatch");
  }

  FriendsList = Store<FriendClientListItem[]>([]);
  ReceivedFriendRequests = Store<FriendRequestListItem[]>([]);
  PendingReceivedFriendRequests = Store<FriendRequestListItem[]>([]);

  constructor(pid: number, parentPid: number, name: string, host: IServiceHost, initBroadcast?: (msg: string) => void) {
    super(pid, parentPid, name, host, initBroadcast);

    this.setSource(__SOURCE__);
  }

  protected async start(): Promise<any> {
    this.initBroadcast?.("Starting friends service");

    if (!this.#globalDispatch) return;

    await this.UpdateReceivedFriendRequests();  
    await this.UpdateFriendsListAsync();

    this.#globalDispatch!.subscribe<[FriendClientListItem[]]>(DispatchEvents.Server_FriendsList, (friends) =>
      this.FriendsList.set(friends)
    );

    this.#globalDispatch!.subscribe<[FriendRequestListItem]>(DispatchEvents.Server_IncomingFriendRequest, (request) =>
      this.HandleIncomingFriendRequest(request)
    );

    this.ReceivedFriendRequests.subscribe((v) => {
      this.PendingReceivedFriendRequests.set(v.filter((req) => req.status === FriendRequestStatus.Pending));
    });
  }

  private async HandleIncomingFriendRequest(request: FriendRequestListItem) {
    if (this.ReceivedFriendRequests().find((req) => req.requestId === request.requestId)) return;

    Daemon.notifications?.sendNotification({
      title: `Friend request`,
      message: `${request.otherUser!.displayName} wants to be your friend!`,
      buttons: [
        { caption: "Accept", action: () => this.#connector.AcceptFriendRequest(request.requestId), suggested: true },
        { caption: "View", action: () => {} },
      ],
    });
  }

  private async UpdateReceivedFriendRequests() {
    this.initBroadcast?.("Updating friend requests");
    const result = await this.#connector.GetReceivedFriendRequests();
    if (!result.success) {
      this.Log(`Failed to update received friend requests list: ${result.errorMessage}`, LogLevel.error);

      return;
    }

    this.ReceivedFriendRequests.set(result.result!);
  }

  private async UpdateFriendsListAsync() {
    this.initBroadcast?.("Updating friends list");

    const result = await this.#connector.GetFriendClientListItems();
    if (!result.success) {
      this.Log(`Failed to refresh friends list: ${result.errorMessage}`, LogLevel.error);
      return;
    }

    this.FriendsList.set(result.result!);
  }
}

export const friendsService: Service = {
  name: "Friends service",
  description: "Handles friendships",
  process: FriendsService,
  initialState: "started",
  startCondition: (d) => !d.safeMode,
};
