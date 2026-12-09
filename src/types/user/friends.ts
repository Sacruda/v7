import type { PublicUserInfo } from ".";

export interface FriendRequest {
  _id: string;
  fromUserId: string; // ObjectId
  toUserId: string; // ObjectId
  status: FriendRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FriendRequestChangeResult {
  fromUserUpdated: boolean;
  toUserUpdated: boolean;
  requestStatus: FriendRequestStatus;
}

export interface FriendRequestListItem {
  requestId: string;
  otherUser?: PublicUserInfo;
  isSent: boolean;
  status: FriendRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FriendClientListItem {
  username: string;
  displayName: string;
  userId: string;
  lastActive?: string;
  online: boolean;
  isAdmin: boolean;
}

export enum FriendRequestStatus {
  Pending,
  Accepted,
  Rejected,
}
