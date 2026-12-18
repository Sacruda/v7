<script lang="ts">
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import ProfilePicture from "$lib/ProfilePicture.svelte";
  import type { FriendClientListItem, FriendRequestListItem } from "$types/user/friends";
  import dayjs from "dayjs";
  import { onMount } from "svelte";

  let { request, service }: { request: FriendRequestListItem; service: IFriendsService } = $props();
  let requestedAtStr = $state<string>(`Requested ${dayjs(request.createdAt).fromNow()}`);

  onMount(() => {
    const interval = setInterval(() => {
      requestedAtStr = `Requested ${dayjs(request.createdAt).fromNow()}`;
    }, 1000);

    return () => clearInterval(interval);
  });
</script>

<div class="list-item">
  <ProfilePicture userId={request.otherUser?.userId} height={32} />
  <div>
    <h1>{request.otherUser?.displayName ?? request.otherUser?.username ?? "Unknown user"}</h1>
    <p class="when" title={dayjs(request.createdAt).format("DD-MM-YYYY HH:mm:ss")}>
      {requestedAtStr}
    </p>
  </div>
  <button class="lucide icon-user-check accept" title="Accept" aria-label="Accept"></button>
  <button class="lucide icon-user-x reject" title="Reject" aria-label="Reject"></button>
</div>
