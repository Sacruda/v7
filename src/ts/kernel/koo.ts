import type { KernelOpModuleType, KernelOpModuleName } from "$interfaces/IWaveKernel";
import { HtmlUtil } from "$ts/util/html";
import { Draggable } from "@neodrag/vanilla";

export class KernelOperationsOverlay {
  public static KOPS_OVERLAY?: HTMLDivElement;

  public static CreateKOpsOverlay() {
    const klog = HtmlUtil.GetKernelLog();
    const div = document.createElement("div");

    div.classList.add("temp-kops-overlay");
    div.id = "kOpsOverlay";

    const draggableDiv = new Draggable(div);

    document.body.append(draggableDiv.node);
    this.KOPS_OVERLAY = div;
  }

  private static CreateKOpDot(type: KernelOpModuleType, name: KernelOpModuleName, event: string) {
    const dot = document.createElement(`div`);

    dot.className = `kops-dot type-${type}`;
    dot.id = `mod_${type}_${name}_${event}`;
    dot.title = `type=${type} name=${name} event=${event}`;

    this.KOPS_OVERLAY?.append(dot);

    return dot;
  }

  public static BlinkKOpDot(modType: KernelOpModuleType, module: KernelOpModuleName, event: string) {
    let dot = this.KOPS_OVERLAY!.querySelector(`div[id="mod_${modType}_${module}_${event}"]`);

    if (!dot) {
      dot = this.CreateKOpDot(modType, module, event);
    }

    requestAnimationFrame(() => {
      dot!.classList.add("active");
      requestAnimationFrame(() => {
        dot!.classList.remove("active");
      });
    });
  }
}
