<script lang="ts">
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import ProfilePicture from "$lib/ProfilePicture.svelte";
  import type { FriendClientListItem } from "$types/user/friends";
  import dayjs from "dayjs";
  import { onMount } from "svelte";

  let { friend, service }: { friend: FriendClientListItem; service: IFriendsService } = $props();
  let lastActiveStr = $state<string>("");

  onMount(() => {
    const interval = setInterval(() => {
      lastActiveStr = `Active ${dayjs(friend.lastActive).fromNow()}`;
      console.log(lastActiveStr, friend, dayjs(friend.lastActive));
    }, 1000);

    return () => clearInterval(interval);
  });
</script>

<div class="list-item">
  <ProfilePicture userId={friend.userId} showOnline online={friend.online} height={32} />
  <div>
    <h1>{friend.displayName ?? friend.username}</h1>
    <p class="when" title={dayjs(friend.lastActive).format("DD-MM-YYYY HH:mm:ss")}>
      {lastActiveStr}
    </p>
  </div>
  <button class="lucide icon-mail" title="Send a message" aria-label="Send a message"></button>
</div>
