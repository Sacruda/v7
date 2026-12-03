import type { ICommandResult } from "$interfaces/ICommandResult";
import type { IFriendsConnector } from "$interfaces/modules/server/IFriendsConnector";
import { CommandResult } from "$ts/result";
import { toForm } from "$ts/util/form";
import type { PublicUserInfo } from "$types/user";
import type { FriendClientListItem, FriendRequest, FriendRequestListItem } from "$types/user/friends";
import { ServerConnector } from ".";

export class FriendsConnector extends ServerConnector implements IFriendsConnector {
  override prefix = "/friends";

  public async GetFriends(): Promise<ICommandResult<PublicUserInfo[]>> {
    try {
      return CommandResult.FromResponse(await this.server.get(`/`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async GetOnlineFriends(): Promise<ICommandResult<PublicUserInfo[]>> {
    try {
      return CommandResult.FromResponse(await this.server.get(`/online`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async RemoveFriend(otherUserId: string): Promise<ICommandResult> {
    try {
      return CommandResult.FromResponse(await this.server.delete(`/${otherUserId}`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async BlockUser(otherUserId: string): Promise<ICommandResult> {
    try {
      return CommandResult.FromResponse(await this.server.post(`/blocking/block/${otherUserId}`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async UnblockUser(otherUserId: string): Promise<ICommandResult> {
    try {
      return CommandResult.FromResponse(await this.server.post(`/blocking/unblock/${otherUserId}`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async GetBlockedPeople(): Promise<ICommandResult<PublicUserInfo[]>> {
    try {
      return CommandResult.FromResponse(await this.server.get(`/blocking`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async AcceptFriendRequest(requestId: string): Promise<ICommandResult> {
    try {
      return CommandResult.FromResponse(await this.server.post(`/requests/accept/${requestId}`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async RejectFriendRequest(requestId: string): Promise<ICommandResult> {
    try {
      return CommandResult.FromResponse(await this.server.post(`/requests/reject/${requestId}`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async CancelFriendRequest(requestId: string): Promise<ICommandResult> {
    try {
      return CommandResult.FromResponse(await this.server.post(`/requests/cancel/${requestId}`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async SendFriendRequest(targetUsername: string): Promise<ICommandResult<FriendRequest>> {
    try {
      return CommandResult.FromResponse(await this.server.post(`/requests`, toForm({ targetUsername })));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async GetReceivedFriendRequests(): Promise<ICommandResult<FriendRequestListItem[]>> {
    try {
      return CommandResult.FromResponse(await this.server.get(`/requests/received`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async GetSentFriendRequests(): Promise<ICommandResult<FriendRequestListItem[]>> {
    try {
      return CommandResult.FromResponse(await this.server.get(`/requests/sent`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }

  public async GetFriendClientListItems(): Promise<ICommandResult<FriendClientListItem[]>> {
    try {
      return CommandResult.FromResponse(await this.server.get(`/friends-list`));
    } catch (e) {
      return CommandResult.AxiosError(e);
    }
  }
}
