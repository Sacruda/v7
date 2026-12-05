import type { ICommandResult } from "$interfaces/ICommandResult";
import type { IBaseService } from "$interfaces/IServiceHost";
import type { IFriendsConnector } from "$interfaces/modules/server/IFriendsConnector";
import type { ReadableStore } from "$types/shared/writable";
import type { FriendClientListItem, FriendRequestListItem } from "$types/user/friends";

export interface IFriendsService extends IBaseService {
  get Connector(): IFriendsConnector;
  FriendsList: ReadableStore<FriendClientListItem[]>;
  SentFriendRequests: ReadableStore<FriendRequestListItem[]>;
  ReceivedFriendRequests: ReadableStore<FriendRequestListItem[]>;
  PendingReceivedFriendRequests: ReadableStore<FriendRequestListItem[]>;

  AcceptFriendRequest(requestId: string): Promise<ICommandResult>;
  RejectFriendRequest(requestId: string): Promise<ICommandResult>;
  CancelFriendRequest(requestId: string): Promise<ICommandResult>;
  SendFriendRequest(otherUsername: string): Promise<ICommandResult>;
}
