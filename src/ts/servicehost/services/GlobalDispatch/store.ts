export const GD_EVENTS = [
  "fs-flush-folder",
  "incoming-friend-request",
  "incoming-message",
  "friend-request-accepted",
  "friend-request-rejected",
  "friend-removed",
  "update-preferences",
  "kicked",
  "disconnect",
  "authorize",
  "authorized",
  "user-dispatch",
  "auth-failed",
  "friends-list",
  "update",
] as const;

export type GlobalDispatchEventType = (typeof GD_EVENTS)[number];

export const DispatchEvents = {
  Server_FsFlushFolder: "fs-flush-folder",
  Server_IncomingFriendRequest: "incoming-friend-request",
  Server_IncomingMessage: "incoming-message",
  Server_FriendRequestAccepted: "friend-request-accepted",
  Server_FriendRequestRejected: "friend-request-rejected",
  Server_FriendRemoved: "friend-removed",
  //   Server_FriendlyNudge: "friendly-nudge",
  Server_UpdatePreferences: "update-preferences",
  Server_Kicked: "kicked",
  Client_Disconnect: "disconnect", // Socket.IO
  Client_Authorize: "authorize",
  Server_Authorized: "authorized",
  Client_UserDispatch: "user-dispatch",
  Server_AuthFailed: "auth-failed",
  Server_FriendsList: "friends-list",
  Client_Update: "update",
};
