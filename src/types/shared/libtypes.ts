export interface SymbolicToggleItem {
  icon: string;
  title?: string;
  className?: string;
  classes?: Record<string, boolean>;
}

export type SymbolicToggleItems = Record<string, SymbolicToggleItem>;
