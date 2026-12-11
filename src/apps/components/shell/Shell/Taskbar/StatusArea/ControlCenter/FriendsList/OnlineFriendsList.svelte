<script lang="ts">
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import OnlineFriend from "./OnlineFriendsList/OnlineFriend.svelte";

  let { service }: { service: IFriendsService } = $props();
  let { FriendsList } = service;
</script>

{#each $FriendsList.filter((friend) => friend.online) as friend (friend.userId)}
  <OnlineFriend {service} {friend} />
{/each}
{#if !$FriendsList.filter((friend) => friend.online).length}
  <p class="empty-list">Nobody's online!</p>
{/if}
