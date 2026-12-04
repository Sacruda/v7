import type { IBaseService } from "$interfaces/IServiceHost";
import type { ReadableStore } from "$types/shared/writable";
import type { GlobalDispatchClient, GlobalDispatchState } from "$types/system/dispatch";

// !tpa
export interface IGlobalDispatch extends IBaseService {
  authorized: boolean;
  ConnectionState: ReadableStore<GlobalDispatchState>;
  get socketId(): string | undefined;
  start(): Promise<void>;
  stop(): Promise<void>;
  connected(): Promise<void>;
  sendUpdate(): void;
  subscribe<T extends Array<any> = any[]>(event: string, callback: (...data: T) => void): void;
  emit(event: string, ...data: any[]): void;
  getClients(): Promise<GlobalDispatchClient[]>;
  disconnectClient(clientId: string): Promise<boolean>;
  enableListener(): void;
}
