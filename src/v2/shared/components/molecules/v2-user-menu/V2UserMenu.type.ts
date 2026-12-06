import * as React from "react";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";

export { V2PopoverAlign, V2PopoverSide };

export interface V2UserMenuProps {
  children: React.ReactNode;
  onOpenProfile?: () => void;
  onOpenSettings?: () => void;
  onOpenCompanyProfile?: () => void;
  onOpenChangelog?: () => void;
  side?: V2PopoverSide;
  align?: V2PopoverAlign;
  className?: string;
}
