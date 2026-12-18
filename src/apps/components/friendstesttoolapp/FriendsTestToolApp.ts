import "$css/apps/components/friendstesttoolapp.css";
import type { App } from "$types/apps/app";
import FriendsTestToolApp from "./FriendsTestToolApp.svelte";
import { FriendsTestToolAppRuntime } from "./runtime";

const FriendsTestToolAppApp: App = {
  metadata: {
    name: "FriendsTestTool",
    version: "1.0.0",
    author: "Sacruda Project",
    icon: "ComponentIcon",
  },
  position: { centered: true },
  size: { w: 640, h: 480 },
  minSize: { w: 320, h: 240 },
  maxSize: { w: NaN, h: NaN },
  state: {
    minimized: false,
    maximized: false,
    headless: false,
    resizable: true,
    fullscreen: false,
  },
  controls: {
    minimize: true,
    maximize: true,
    close: true,
  },
  assets: {
    runtime: FriendsTestToolAppRuntime,
    component: FriendsTestToolApp as any,
  },
  id: "FriendsTestToolApp",
};

export default FriendsTestToolAppApp;
