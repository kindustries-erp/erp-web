import * as React from "react";

export interface V2DrawerHostTabInfo {
  instanceId: string | null;
  pageKey?: string;
  pageLabel?: string;
  isActive: boolean;
}

const DEFAULT_HOST_TAB: V2DrawerHostTabInfo = {
  instanceId: null,
  isActive: true,
};

const V2DrawerHostTabContext =
  React.createContext<V2DrawerHostTabInfo>(DEFAULT_HOST_TAB);

export interface V2DrawerHostTabProviderProps {
  instanceId: string | null;
  pageKey?: string;
  pageLabel?: string;
  isActive?: boolean;
  children: React.ReactNode;
}

/**
 * Cung cấp định danh tab đang chứa drawer để App.tsx / V2RouterView giữ sống tab đó
 * khi user minimize hoặc pin drawer rồi chuyển sang trang khác.
 */
export const V2DrawerHostTabProvider: React.FC<
  V2DrawerHostTabProviderProps
> = ({ instanceId, pageKey, pageLabel, isActive = true, children }) => {
  const value = React.useMemo(
    () => ({ instanceId, pageKey, pageLabel, isActive }),
    [instanceId, pageKey, pageLabel, isActive],
  );
  return (
    <V2DrawerHostTabContext.Provider value={value}>
      {children}
    </V2DrawerHostTabContext.Provider>
  );
};

export function useV2DrawerHostTab(): V2DrawerHostTabInfo {
  return React.useContext(V2DrawerHostTabContext);
}
