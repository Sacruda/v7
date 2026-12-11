<script lang="ts">
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import { RelativeTimeMod } from "$ts/dayjs";
  import dayjs from "dayjs";
  import relativeTime from "dayjs/plugin/relativeTime";
  import updateLocale from "dayjs/plugin/updateLocale";
  import FriendRequest from "./FriendRequestsList/FriendRequest.svelte";

  let { service }: { service: IFriendsService } = $props();
  let { PendingReceivedFriendRequests } = service;

  dayjs.extend(relativeTime);
  dayjs.extend(updateLocale);
  dayjs.updateLocale("en", RelativeTimeMod);
</script>

{#each $PendingReceivedFriendRequests as request (request.requestId)}
  <FriendRequest {request} {service} />
{/each}
{#if !$PendingReceivedFriendRequests.length}
  <p class="empty-list">You're all caught up!</p>
{/if}
