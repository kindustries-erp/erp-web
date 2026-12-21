import React from "react";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { TooltipProvider } from "@/v2/shared/ui/tooltip";
import { V2StandardDrawerDesktop } from "./desktop/V2StandardDrawer.desktop";
import { V2StandardDrawerMobile } from "./mobile/V2StandardDrawer.mobile";
import type { V2StandardDrawerProps } from "./V2StandardDrawer.type";

export const V2StandardDrawer: React.FC<V2StandardDrawerProps> = (props) => {
  const { isMobile } = useViewport();
  return (
    <TooltipProvider delayDuration={350} skipDelayDuration={0}>
      {isMobile ? (
        <V2StandardDrawerMobile {...props} />
      ) : (
        <V2StandardDrawerDesktop {...props} />
      )}
    </TooltipProvider>
  );
};
