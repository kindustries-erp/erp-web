import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import type { V2PageIconProps } from "./V2PageIcon.type";

export const V2PageIcon = React.forwardRef<HTMLSpanElement, V2PageIconProps>(
  ({ children, className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "v2-page-icon flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary [&>svg]:!h-5 [&>svg]:!w-5 sm:[&>svg]:!h-6 sm:[&>svg]:!w-6",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  ),
);
V2PageIcon.displayName = "V2PageIcon";
