<script lang="ts">
  import type { IArcFindService } from "$interfaces/services/IArcFindService";
  import Spinner from "$lib/Spinner.svelte";
  import SearchResult from "./SearchResults/SearchResult.svelte";

  const { service }: { service: IArcFindService } = $props();
  const { searching, searchResults } = service;
</script>

{#if $searching}
  <Spinner height={32} />
{:else if !$searchResults?.length}
  <p class="no-results">Couldn't find anything</p>
{:else}
  {#each $searchResults ?? [] as result, i (`${result.refIndex}-${result.score}-${result.matches}-${i}`)}
    <SearchResult {result} {i} {service} />
  {/each}
{/if}
