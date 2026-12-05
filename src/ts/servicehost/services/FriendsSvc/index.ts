import type { ICommandResult } from "$interfaces/ICommandResult";
import type { IServiceHost } from "$interfaces/IServiceHost";
import type { IFriendsConnector } from "$interfaces/modules/server/IFriendsConnector";
import type { IFriendsService } from "$interfaces/services/IFriendsService";
import type { IGlobalDispatch } from "$interfaces/services/IGlobalDispatch";
import { Daemon } from "$ts/env";
import { BaseService } from "$ts/servicehost/base";
import { Store } from "$ts/writable";
import type { Service } from "$types/services/service";
import { LogLevel } from "$types/shared/logging";
import { FriendRequestStatus, type FriendClientListItem, type FriendRequestListItem } from "$types/user/friends";
import { DispatchEvents } from "../GlobalDispatch/store";

export class FriendsService extends BaseService implements IFriendsService {
  get Connector() {
    return this.GetConnector<IFriendsConnector>("FriendsConnector")!;
  }

  get #globalDispatch() {
    return Daemon.serviceHost?.getService<IGlobalDispatch>("GlobalDispatch");
  }

  FriendsList = Store<FriendClientListItem[]>([]);
  ReceivedFriendRequests = Store<FriendRequestListItem[]>([]);
  PendingReceivedFriendRequests = Store<FriendRequestListItem[]>([]);
  SentFriendRequests = Store<FriendRequestListItem[]>([]);

  constructor(pid: number, parentPid: number, name: string, host: IServiceHost, initBroadcast?: (msg: string) => void) {
    super(pid, parentPid, name, host, initBroadcast);

    this.setSource(__SOURCE__);
  }

  protected async start(): Promise<any> {
    this.initBroadcast?.("Starting friends service");

    if (!this.#globalDispatch) return;

    await this.UpdateReceivedFriendRequests();
    await this.UpdateSentFriendRequests();
    await this.UpdateFriendsListAsync();

    this.#globalDispatch!.subscribe<[FriendClientListItem[]]>(DispatchEvents.Server_FriendsList, (friends) =>
      this.FriendsList.set(friends)
    );

    this.#globalDispatch!.subscribe<[FriendRequestListItem]>(DispatchEvents.Server_IncomingFriendRequest, (request) =>
      this.HandleIncomingFriendRequest(request)
    );

    this.#globalDispatch!.subscribe<[FriendRequestListItem]>(DispatchEvents.Server_FriendRequestAccepted, () =>
      this.UpdateSentFriendRequests()
    );

    this.#globalDispatch!.subscribe<[FriendRequestListItem]>(DispatchEvents.Server_FriendRequestRejected, () =>
      this.UpdateSentFriendRequests()
    );

    this.ReceivedFriendRequests.subscribe((v) => {
      this.PendingReceivedFriendRequests.set(v.filter((req) => req.status === FriendRequestStatus.Pending));
    });
  }

  private async HandleIncomingFriendRequest(request: FriendRequestListItem) {
    if (this.ReceivedFriendRequests().find((req) => req.requestId === request.requestId)) return;

    this.ReceivedFriendRequests.update((v) => {
      v.push(request);
      return v;
    });

    Daemon.notifications?.sendNotification({
      title: `Friend request`,
      message: `${request.otherUser!.displayName} wants to be your friend!`,
      buttons: [
        { caption: "Accept", action: () => this.Connector.AcceptFriendRequest(request.requestId), suggested: true },
        { caption: "View", action: () => {} },
      ],
    });
  }

  private async UpdateReceivedFriendRequests() {
    this.initBroadcast?.("Updating friend requests");
    const result = await this.Connector.GetReceivedFriendRequests();
    if (!result.success) {
      this.Log(`Failed to update received friend requests list: ${result.errorMessage}`, LogLevel.error);

      return;
    }

    this.ReceivedFriendRequests.set(result.result!);
  }

  private async UpdateSentFriendRequests() {
    this.initBroadcast?.("Updating sent friend requests");
    const result = await this.Connector.GetSentFriendRequests();
    if (!result.success) {
      this.Log(`Failed to update sent friend requests list: ${result.errorMessage}`, LogLevel.error);

      return;
    }

    this.SentFriendRequests.set(result.result!);
  }

  private async UpdateFriendsListAsync() {
    this.initBroadcast?.("Updating friends list");

    const result = await this.Connector.GetFriendClientListItems();
    if (!result.success) {
      this.Log(`Failed to refresh friends list: ${result.errorMessage}`, LogLevel.error);
      return;
    }

    this.FriendsList.set(result.result!);
  }

  public async AcceptFriendRequest(requestId: string) {
    const result = await this.Connector.AcceptFriendRequest(requestId);
    if (result.success) {
      await this.UpdateReceivedFriendRequests();
    }

    return result;
  }

  public async RejectFriendRequest(requestId: string) {
    const result = await this.Connector.RejectFriendRequest(requestId);
    if (result.success) {
      await this.UpdateReceivedFriendRequests();
    }

    return result;
  }

  public async CancelFriendRequest(requestId: string) {
    const result = await this.Connector.CancelFriendRequest(requestId);
    if (result.success) {
      await this.UpdateSentFriendRequests();
    }

    return result;
  }

  public async SendFriendRequest(otherUsername: string): Promise<ICommandResult> {
    const result = await this.Connector.SendFriendRequest(otherUsername);
    if (result.success) {
      await this.UpdateSentFriendRequests();
    }

    return result;
  }
}

export const friendsService: Service = {
  name: "Friends service",
  description: "Handles friendships",
  process: FriendsService,
  initialState: "started",
  startCondition: (d) => !d.safeMode,
};
