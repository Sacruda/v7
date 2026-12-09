<script lang="ts">
  import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import FriendRequestsList from "./FriendsList/FriendRequestsList.svelte";
  import OnlineFriendsList from "./FriendsList/OnlineFriendsList.svelte";

  let { process, service }: { process: IShellRuntime; service: IFriendsService } = $props();
  let { FriendsList, PendingReceivedFriendRequests } = service;

  let selected = $state<string>("online");
</script>

<div class="friends-list">
  <div class="header">
    <h1>
      {#if selected === "online"}
        Online friends
      {:else if selected === "requests"}
        Received friend requests
      {/if}
    </h1>
    <div class="toggle">
      <button
        class="lucide icon-users-round"
        title="Online friends"
        class:selected={selected === "online"}
        onclick={() => (selected = "online")}
        aria-label="Online friends"
      ></button>
      <button
        class="lucide icon-hourglass"
        title="Friend requests"
        class:selected={selected === "requests"}
        onclick={() => (selected = "requests")}
        aria-label="Friend requests"
        class:has-requests={$PendingReceivedFriendRequests?.length}
      ></button>
    </div>
  </div>
  <div class="items">
    {#if selected === "requests"}
      <FriendRequestsList {service} />
    {:else if selected === "online"}
      <OnlineFriendsList {service} />
    {/if}
  </div>
</div>
