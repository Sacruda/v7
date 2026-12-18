<script lang="ts">
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import { Plural } from "$ts/util";
  import { onMount } from "svelte";

  let { service }: { service: IFriendsService } = $props();
  const { FriendsList } = service;

  let onlineCount = $state<number>(0);

  onMount(() => {
    const sub = FriendsList.subscribe((v) => {
      onlineCount = v.filter((friend) => friend.online).length;
    });

    return () => sub();
  });
</script>

{#if $FriendsList?.length}
  <span
    class="lucide icon-users-round friends-status"
    class:any-online={!!onlineCount}
    title="{$FriendsList.length} {Plural('friend', $FriendsList.length)} - {onlineCount} online"
  ></span>
{/if}
