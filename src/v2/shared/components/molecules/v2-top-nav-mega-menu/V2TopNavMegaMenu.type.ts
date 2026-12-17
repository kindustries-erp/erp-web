import type * as React from "react";
import type { V2NavItem, V2NavSectionData } from "@/v2/shared/types";

/** Biến thể bố cục lưới của V2TopNavMegaMenu */
export enum V2TopNavMegaMenuVariant {
  AUTO = "auto",
  COMPACT = "compact",
  WIDE = "wide",
}

export interface V2TopNavMegaMenuProps {
  /** Ẩn cột giới thiệu phân hệ bên trái (khi nhúng trong popover hẹp) */
  hideAside?: boolean;
  section?: V2NavSectionData | null;
  overflowSections?: V2NavSectionData[];
  activeId?: string;
  variant?: V2TopNavMegaMenuVariant;
  seamless?: boolean;
  onNavigate?: (item: V2NavItem) => void;
  onItemContextMenu?: (item: V2NavItem, event: React.MouseEvent) => void;
  onClose?: () => void;
  className?: string;
}
