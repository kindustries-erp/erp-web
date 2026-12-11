import type * as React from "react";

export interface V2DrawerResizeHandleProps {
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onDoubleClick?: () => void;
  isResizing?: boolean;
  ariaLabel?: string;
  className?: string;
}
