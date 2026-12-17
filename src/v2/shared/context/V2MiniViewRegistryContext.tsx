import * as React from "react";
import type { MiniViewDocType } from "../stores/useV2MiniViewStore";
import type {
  MiniViewAdapterHook,
  MiniViewAdapterRegistry,
} from "../components/molecules/v2-mini-view-card/V2MiniViewCard.type";

const defaultGenericAdapter: MiniViewAdapterHook = (entry) => ({
  loading: false,
  title: entry.title,
  subtitle: entry.subtitle,
  statusLabel: entry.statusLabel,
  summaryFields: entry.snapshot ?? [],
  tabs: entry.tabs,
  onOpenFullDrawer: entry.onOpenFull,
});

const MiniViewRegistryContext = React.createContext<MiniViewAdapterRegistry>(
  {},
);

export interface V2MiniViewRegistryProviderProps {
  registry: MiniViewAdapterRegistry;
  children: React.ReactNode;
}

export const V2MiniViewRegistryProvider: React.FC<
  V2MiniViewRegistryProviderProps
> = ({ registry, children }) => (
  <MiniViewRegistryContext.Provider value={registry}>
    {children}
  </MiniViewRegistryContext.Provider>
);

export function useMiniViewAdapterForType(
  docType: MiniViewDocType,
): MiniViewAdapterHook {
  const registry = React.useContext(MiniViewRegistryContext);
  return registry[docType] ?? registry.generic ?? defaultGenericAdapter;
}
