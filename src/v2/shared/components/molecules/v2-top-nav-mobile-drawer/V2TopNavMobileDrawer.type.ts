import type * as React from "react";
import type { V2NavItem, V2NavSectionData } from "@/v2/shared/types";

export interface V2TopNavMobileDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sections: V2NavSectionData[];
  activeId?: string;
  appName?: string;
  onNavigate?: (item: V2NavItem) => void;
  onItemContextMenu?: (item: V2NavItem, event: React.MouseEvent) => void;
}
