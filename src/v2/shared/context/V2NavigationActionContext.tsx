import * as React from "react";

export interface V2NavigationActionContextValue {
  onGoHome?: () => void;
}

const V2NavigationActionContext =
  React.createContext<V2NavigationActionContextValue>({});

export interface V2NavigationActionProviderProps {
  onGoHome?: () => void;
  children: React.ReactNode;
}

/** Cung cấp hành động điều hướng về trang đầu được phân quyền cho tầng V2 mà không phụ thuộc store V1. */
export const V2NavigationActionProvider: React.FC<
  V2NavigationActionProviderProps
> = ({ onGoHome, children }) => {
  const value = React.useMemo(() => ({ onGoHome }), [onGoHome]);
  return (
    <V2NavigationActionContext.Provider value={value}>
      {children}
    </V2NavigationActionContext.Provider>
  );
};

export function useV2NavigationAction(): V2NavigationActionContextValue {
  return React.useContext(V2NavigationActionContext);
}
