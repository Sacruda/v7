<script lang="ts">
  import type { IFriendsTestToolAppRuntime } from "$interfaces/runtimes/IFriendsTestToolAppRuntime";
  import dayjs from "dayjs";

  let { process }: { process: IFriendsTestToolAppRuntime } = $props();
  const { FriendsList } = process.friends;
</script>

<div class="utility-table-wrapper">
  <table>
    <thead>
      <tr>
        <th>Username</th>
        <th>Display name</th>
        <th>Last active</th>
        <th>Online</th>
        <th>Admin</th>
        <th>Remove</th>
      </tr>
    </thead>
    <tbody>
      {#each $FriendsList as friend (friend.userId)}
        <tr>
          <td>{friend.username}</td>
          <td>{friend.displayName}</td>
          <td>{dayjs(friend.lastActive).format("DD-MM-YYYY HH:mm:ss")}</td>
          <td>{friend.online ? "Yes" : "No"}</td>
          <td>{friend.isAdmin ? "Yes" : "No"}</td>
          <td
            ><button onclick={() => process.Wrap(() => process.friends.Connector.RemoveFriend(friend.userId))}>Remove</button></td
          >
        </tr>
      {/each}
    </tbody>
  </table>
</div>
