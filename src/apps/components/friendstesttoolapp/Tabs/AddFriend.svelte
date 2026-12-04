<script lang="ts">
  import type { IFriendsTestToolAppRuntime } from "$interfaces/runtimes/IFriendsTestToolAppRuntime";

  let { process }: { process: IFriendsTestToolAppRuntime } = $props();
  let otherUsername = $state<string>("");
</script>

<input type="text" bind:value={otherUsername} />
<button onclick={() => process.Wrap(() => process.friends.Connector.SendFriendRequest(otherUsername))} disabled={!otherUsername}
  >Send request</button
>
