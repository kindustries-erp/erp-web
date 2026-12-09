import * as React from "react";

const V2DrawerLayerContext = React.createContext<number | null>(null);

export interface V2DrawerLayerProviderProps {
  zIndex: number;
  children: React.ReactNode;
}

/** Truyền z-index của V2StandardDrawer hiện tại xuống cho các overlay/fullscreen con */
export function V2DrawerLayerProvider({
  zIndex,
  children,
}: V2DrawerLayerProviderProps) {
  return (
    <V2DrawerLayerContext.Provider value={zIndex}>
      {children}
    </V2DrawerLayerContext.Provider>
  );
}

/** Lấy z-index của V2StandardDrawer cha gần nhất (null nếu không nằm trong drawer V2) */
export function useV2DrawerLayerZIndex(): number | null {
  return React.useContext(V2DrawerLayerContext);
}
