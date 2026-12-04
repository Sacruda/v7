import type { IAppProcess } from "$interfaces/IAppProcess";
import type { ICommandResult } from "$interfaces/ICommandResult";
import type { IFriendsService } from "$interfaces/services/IFriendsService";
import type { MaybePromise } from "$types/shared/common";
import type { Component } from "svelte";

// !tpa
export interface IFriendsTestToolAppRuntime extends IAppProcess {
  readonly TABS: Record<string, Component<any>>;
  get friends(): IFriendsService;
  Wrap(cb: () => MaybePromise<ICommandResult>): Promise<void>;
}
