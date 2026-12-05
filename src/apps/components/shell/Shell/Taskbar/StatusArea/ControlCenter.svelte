<script lang="ts">
  import type { IShellRuntime } from "$interfaces/runtimes/IShellRuntime";

  const { process }: { process: IShellRuntime } = $props();
  const { userPreferences, controlCenterOpened } = process;
</script>

<div
  class="control-center-popup shell-colored"
  class:opened={$controlCenterOpened}
  class:colored={$userPreferences.shell.taskbar.colored}
>
  control-center
</div>
