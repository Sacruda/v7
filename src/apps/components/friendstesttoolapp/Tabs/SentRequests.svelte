<script lang="ts">
  import type { IFriendsTestToolAppRuntime } from "$interfaces/runtimes/IFriendsTestToolAppRuntime";
  import { FriendRequestStatus } from "$types/user/friends";

  let { process }: { process: IFriendsTestToolAppRuntime } = $props();
  const { SentFriendRequests } = process.friends;
</script>

<div class="utility-table-wrapper">
  <table>
    <thead>
      <tr>
        <th>Direction</th>
        <th>User</th>
        <th>Status</th>
        <th>Cancel</th>
      </tr>
    </thead>
    <tbody>
      {#each $SentFriendRequests as request (request.requestId)}
        <tr>
          <td>{request.isSent ? "Sent" : "Received"}</td>
          <td>{request.otherUser?.displayName ?? request.otherUser?.username ?? "Unknown user"}</td>
          <td>{FriendRequestStatus[request.status]}</td>
          <td>
            <button
              onclick={() => process.Wrap(() => process.friends.CancelFriendRequest(request.requestId))}
              disabled={request.status !== FriendRequestStatus.Pending}
            >
              Cancel
            </button>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
