import type { PageKey } from "@/shared/types";

export enum V2ContextMenuSource {
  SIDEBAR = "sidebar",
  TABBAR = "tabbar",
}

export interface V2AppContextMenuState {
  x: number;
  y: number;
  page: PageKey;
  instanceId?: string;
  tab?: string;
  label: string;
  source: V2ContextMenuSource;
}

export type V2AppContextMenuProps = Record<string, never>;
