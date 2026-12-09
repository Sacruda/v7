<script lang="ts">
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import { RelativeTimeMod } from "$ts/dayjs";
  import dayjs from "dayjs";
  import relativeTime from "dayjs/plugin/relativeTime";
  import updateLocale from "dayjs/plugin/updateLocale";
  import OnlineFriend from "./OnlineFriendsList/OnlineFriend.svelte";

  let { service }: { service: IFriendsService } = $props();
  let { FriendsList } = service;

  // dayjs.extend(relativeTime);
  // dayjs.extend(updateLocale);
  // dayjs.updateLocale("en", RelativeTimeMod);
</script>

{#each $FriendsList.filter((friend) => friend.online) as friend (friend.userId)}
  <OnlineFriend {service} {friend} />
{/each}
{#if !$FriendsList.filter((friend) => friend.online).length}
  <p class="empty-list">Nobody's online!</p>
{/if}
