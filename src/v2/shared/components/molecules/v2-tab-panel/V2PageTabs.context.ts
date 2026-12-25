import * as React from "react";

export interface V2PageTabsContextValue {
  activeTab: string;
  slots: Record<string, HTMLElement | null>;
  /** Chuyển tab từ bên trong nội dung tab (ví dụ bộ chọn nguồn đổi giữa hai tab gộp chung một chip). */
  selectTab?: (key: string) => void;
}

export const V2PageTabsContext =
  React.createContext<V2PageTabsContextValue | null>(null);

export interface V2TabPanelContextValue {
  tabKey: string;
  /** Panel đang hiển thị; panel ẩn (keepAlive) vẫn mounted nhưng là false */
  isActive: boolean;
}

export const V2TabPanelContext =
  React.createContext<V2TabPanelContextValue | null>(null);

export const useV2PageTabs = () => React.useContext(V2PageTabsContext);
export const useV2TabPanelKey = () =>
  React.useContext(V2TabPanelContext)?.tabKey ?? null;
/** Ngoài panel thì coi là đang hiển thị. */
export const useV2TabPanelIsActive = () =>
  React.useContext(V2TabPanelContext)?.isActive ?? true;
