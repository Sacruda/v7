<script lang="ts">
  import type { IFriendsTestToolAppRuntime } from "$interfaces/runtimes/IFriendsTestToolAppRuntime";
  import NewTabs from "$lib/NewTabs.svelte";

  const { process }: { process: IFriendsTestToolAppRuntime } = $props();
</script>

<NewTabs {process} tabs={process.TABS} initialTab="List"></NewTabs>
