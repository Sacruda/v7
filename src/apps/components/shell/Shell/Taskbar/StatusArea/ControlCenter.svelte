<script lang="ts">
  import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";
  import type { IFriendsService } from "$interfaces/services/IFriendsService";
  import type { IGlobalDispatch } from "$interfaces/services/IGlobalDispatch";
  import ServiceGate from "$lib/ServiceGate.svelte";
  import DispatchStatusControlCenterPill from "./ControlCenter/DispatchStatusControlCenterPill.svelte";
  import FriendsList from "./ControlCenter/FriendsList.svelte";

  const { process }: { process: IShellRuntime } = $props();
  const { userPreferences, controlCenterOpened, stackBusy } = process;
</script>

<div
  class="control-center-popup shell-colored"
  class:opened={$controlCenterOpened}
  class:colored={$userPreferences.shell.taskbar.colored}
>
  <div class="top">
    <ServiceGate id="GlobalDispatch">
      {#snippet ifActive(service: IGlobalDispatch)}
        <DispatchStatusControlCenterPill {service} />
      {/snippet}
      {#snippet ifInactive()}
        <div class="control-center-pill clr-red-invert">
          <span class="lucide icon-wifi-off"></span>
          <div>
            <h1 class="title">Websocket</h1>
            <p class="state">Stopped</p>
          </div>
        </div>
      {/snippet}
    </ServiceGate>
    <div class="control-center-pill" class:clr-blue-invert={$stackBusy}>
      <span class="lucide icon-clock-3"></span>
      <div>
        <h1 class="title">Process Stack</h1>
        <p class="state">{$stackBusy ? "Busy" : "Not busy"}</p>
      </div>
    </div>
  </div>

  <ServiceGate id="FriendsSvc">
    {#snippet ifActive(service: IFriendsService)}
      <FriendsList {process} {service} />
    {/snippet}
  </ServiceGate>
</div>
