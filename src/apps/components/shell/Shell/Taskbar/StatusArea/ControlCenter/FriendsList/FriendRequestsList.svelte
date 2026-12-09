<script lang="ts">
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import ProfilePicture from "$lib/ProfilePicture.svelte";
  import { RelativeTimeMod } from "$ts/dayjs";
  import dayjs from "dayjs";
  import relativeTime from "dayjs/plugin/relativeTime";
  import updateLocale from "dayjs/plugin/updateLocale";

  let { service }: { service: IFriendsService } = $props();
  let { PendingReceivedFriendRequests } = service;

  dayjs.extend(relativeTime);
  dayjs.extend(updateLocale);
  dayjs.updateLocale("en", RelativeTimeMod);
</script>

{#each $PendingReceivedFriendRequests as request (request.requestId)}
  <div class="list-item">
    <ProfilePicture userId={request.otherUser!.userId} height={32} />
    <div>
      <h1>{request.otherUser!.displayName ?? request.otherUser!.username}</h1>
      <p class="when" title={dayjs(request.createdAt).format("DD-MM-YYYY HH:mm:ss")}>
        Sent {dayjs(request.createdAt).fromNow()}
      </p>
    </div>
    <button class="lucide icon-mail" title="Send a message" aria-label="Send a message"></button>
  </div>
{/each}
{#if !$PendingReceivedFriendRequests.length}
  <p class="empty-list">You're all caught up!</p>
{/if}
