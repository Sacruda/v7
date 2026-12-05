<script lang="ts">
  import type { IArcFindService } from "$interfaces/services/IArcFindService";
  import Icon from "$lib/Icon.svelte";
  import type { SearchItem } from "$types/services/search";
  import type { FuseResult } from "fuse.js";

  const { result, i, service }: { result: FuseResult<SearchItem>; i: number; service: IArcFindService } = $props();
  const { SelectionIndex } = service;
</script>

<button
  class="list-item"
  title={result.item.description}
  onclick={() => service?.Trigger(result.item)}
  class:selected={i == $SelectionIndex}
>
  <Icon icon={result.item.image ?? "EmptyMimeIcon"} />
  <span class="name">
    <p>{result.item.caption}</p>
    <p class="description">{result.item.description}</p>
  </span>
</button>
