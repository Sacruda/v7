<script lang="ts">
  import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import SymbolicToggle from "$lib/Window/SymbolicToggle.svelte";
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
    <SymbolicToggle
      bind:selected
      items={{
        online: {
          icon: "users-round",
          title: "Online friends",
        },
        requests: {
          icon: "hourglass",
          title: "Friend requests",
          classes: {
            "has-requests": !!$PendingReceivedFriendRequests?.length,
          },
        },
      }}
    ></SymbolicToggle>
  </div>
  <div class="items">
    {#if selected === "requests"}
      <FriendRequestsList {service} />
    {:else if selected === "online"}
      <OnlineFriendsList {service} />
    {/if}
  </div>
</div>
