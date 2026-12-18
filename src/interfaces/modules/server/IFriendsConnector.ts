import type { ICommandResult } from "$interfaces/ICommandResult";
import type { PublicUserInfo } from "$types/user";
import type { FriendClientListItem, FriendRequest, FriendRequestListItem } from "$types/user/friends";
import type { IServerConnector } from "../IServerManager";

export interface IFriendsConnector extends IServerConnector {
  GetFriends(): Promise<ICommandResult<PublicUserInfo[]>>;
  GetOnlineFriends(): Promise<ICommandResult<PublicUserInfo[]>>;
  RemoveFriend(otherUserId: string): Promise<ICommandResult>;
  BlockUser(otherUserId: string): Promise<ICommandResult>;
  UnblockUser(otherUserId: string): Promise<ICommandResult>;
  GetBlockedPeople(): Promise<ICommandResult<PublicUserInfo[]>>;
  AcceptFriendRequest(requestId: string): Promise<ICommandResult>;
  RejectFriendRequest(requestId: string): Promise<ICommandResult>;
  CancelFriendRequest(requestId: string): Promise<ICommandResult>;
  SendFriendRequest(targetUsername: string): Promise<ICommandResult<FriendRequest>>;
  GetReceivedFriendRequests(): Promise<ICommandResult<FriendRequestListItem[]>>;
  GetSentFriendRequests(): Promise<ICommandResult<FriendRequestListItem[]>>;
  GetFriendClientListItems(): Promise<ICommandResult<FriendClientListItem[]>>;
}
