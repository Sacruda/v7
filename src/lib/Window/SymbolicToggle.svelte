<script lang="ts">
  import type { SymbolicToggleItems } from "$types/shared/libtypes";
  import SymbolicToggleOption from "./SymbolicToggle/SymbolicToggleOption.svelte";

  let { items, selected = $bindable() }: { items: SymbolicToggleItems; selected: string } = $props();
</script>

<div class="window-symbolic-toggle">
  {#each Object.entries(items) as [id, item] (id)}
    <SymbolicToggleOption {item} {id} bind:selected />
  {/each}
</div>
