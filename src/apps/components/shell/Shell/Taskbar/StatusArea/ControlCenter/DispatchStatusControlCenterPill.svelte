<script lang="ts">
  import type { IGlobalDispatch } from "$interfaces/services/IGlobalDispatch";
  import { onMount } from "svelte";

  let { service }: { service: IGlobalDispatch } = $props();
  let stateCaption = $state<string>();

  const { ConnectionState } = service;

  onMount(() => {
    const unsubscribe = ConnectionState.subscribe((v) => {
      switch (v) {
        case "connected":
          stateCaption = "Connected";
          break;
        case "connecting":
          stateCaption = "Connecting";
          break;
        case "disconnected":
          stateCaption = "Offline";
          break;
      }
    });

    return () => unsubscribe();
  });
</script>

<div
  class="control-center-pill"
  class:clr-red-invert={$ConnectionState === "disconnected"}
  class:clr-orange-invert={$ConnectionState === "connecting"}
  class:clr-green-invert={$ConnectionState === "connected"}
>
  <span
    class="lucide state-{$ConnectionState}"
    class:icon-wifi-off={$ConnectionState === "disconnected"}
    class:icon-wifi-sync={$ConnectionState === "connecting"}
    class:icon-wifi={$ConnectionState === "connected"}
  ></span>
  <div>
    <h1 class="title">Websocket</h1>
    <p class="state">{stateCaption}</p>
  </div>
</div>
