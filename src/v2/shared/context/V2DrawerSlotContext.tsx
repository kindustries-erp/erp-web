import * as React from "react";

const V2DrawerSlotContext = React.createContext<string | null>(null);

export interface V2DrawerSlotProviderProps {
  slotKey: string;
  children: React.ReactNode;
}

/**
 * Gắn định danh slot ổn định cho mỗi drawer trong trang hỗ trợ mở nhiều drawer cùng lúc.
 */
export const V2DrawerSlotProvider: React.FC<V2DrawerSlotProviderProps> = ({
  slotKey,
  children,
}) => (
  <V2DrawerSlotContext.Provider value={slotKey}>
    {children}
  </V2DrawerSlotContext.Provider>
);

export function useV2DrawerSlot(): string | null {
  return React.useContext(V2DrawerSlotContext);
}
