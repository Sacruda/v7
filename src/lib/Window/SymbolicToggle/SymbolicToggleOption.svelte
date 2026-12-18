<script lang="ts">
  import type { SymbolicToggleItem } from "$types/shared/libtypes";

  let { id, item, selected = $bindable() }: { id: string; item: SymbolicToggleItem; selected: string } = $props();
  let conditionalClasses = $derived.by(() => {
    item.classes ??= {};
    let result = "";

    for (const key in item.classes) {
      if (!!item.classes[key]) {
        result += `${key} `;
      }
    }

    return result;
  });
</script>

<button
  class="toggle-option lucide icon-{item.icon} {item.className ?? ''} {conditionalClasses}"
  title={item.title}
  aria-label={item.title}
  onclick={() => (selected = id)}
  class:selected={selected === id}
></button>
