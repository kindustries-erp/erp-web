import * as React from "react";

const LegacyReadOnlyContext = React.createContext(false);

/** Trang legacy chỉ xem: bên trong provider này mọi quyền khác `read` bị coi như không có. */
export const LegacyReadOnlyProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => (
  <LegacyReadOnlyContext.Provider value={true}>
    {children}
  </LegacyReadOnlyContext.Provider>
);
LegacyReadOnlyProvider.displayName = "LegacyReadOnlyProvider";

/** `true` khi đang ở trang legacy chỉ xem. */
export const useIsLegacyReadOnly = (): boolean =>
  React.useContext(LegacyReadOnlyContext);

/** Hành động được giữ lại ở chế độ chỉ xem. */
export const isReadOnlySafeAction = (action: string): boolean =>
  action === "read";
