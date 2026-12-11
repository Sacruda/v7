<script lang="ts">
  import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import type { IGlobalDispatch } from "$interfaces/services/IGlobalDispatch";
  import ServiceGate from "$lib/ServiceGate.svelte";
  import { Daemon } from "$ts/env";
  import ControlCenter from "./StatusArea/ControlCenter.svelte";
  import DispatchStatus from "./StatusArea/DispatchStatus.svelte";
  import FriendsOnlineStatus from "./StatusArea/FriendsOnlineStatus.svelte";
  import Battery from "./StatusTray/Battery.svelte";
  import StackBusy from "./StatusTray/StackBusy.svelte";

  const { process }: { process: IShellRuntime } = $props();
  const { stackBusy, controlCenterOpened } = process;
  const { battery } = Daemon?.power! || {}!;
</script>

<div class="status-area">
  <ControlCenter {process} />
  <button
    class="menu-trigger status-area-button"
    class:active={$controlCenterOpened}
    onclick={() => ($controlCenterOpened = !$controlCenterOpened)}
  >
    <ServiceGate id="FriendsSvc">
      {#snippet ifActive(service: IFriendsService)}
        <FriendsOnlineStatus {service} />
      {/snippet}
    </ServiceGate>
    <ServiceGate id="GlobalDispatch">
      {#snippet ifActive(service: IGlobalDispatch)}
        <DispatchStatus {service} />
      {/snippet}
    </ServiceGate>
    <StackBusy {stackBusy} />
    {#if Daemon?.power}
      <Battery {battery} userPreferences={process.userPreferences} />
    {:else}
      <span class="lucide error-text battery icon-triangle-alert" title="ERR_NO_DAEMON"></span>``
    {/if}
  </button>
</div>
