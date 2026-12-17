import * as React from "react";
import { AlertCircle, AlertTriangle } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2AlertBannerTone,
  type V2AlertBannerProps,
} from "./V2AlertBanner.type";

const TONE: Record<V2AlertBannerTone, { box: string; text: string }> = {
  [V2AlertBannerTone.DESTRUCTIVE]: {
    box: "border-destructive/30 bg-destructive/10 text-destructive",
    text: "text-destructive",
  },
  [V2AlertBannerTone.WARNING]: {
    box: "border-warning bg-warning-bg text-warning",
    text: "text-warning",
  },
};

/** Banner thông báo trong khối nội dung: lỗi (mặc định) hoặc cảnh báo */
export const V2AlertBanner = React.forwardRef<
  HTMLDivElement,
  V2AlertBannerProps
>(
  (
    { className, children, tone = V2AlertBannerTone.DESTRUCTIVE, ...props },
    ref,
  ) => {
    const warning = tone === V2AlertBannerTone.WARNING;
    const Icon = warning ? AlertTriangle : AlertCircle;
    return (
      <div
        ref={ref}
        role={warning ? "status" : "alert"}
        className={cn(
          "flex items-center gap-2.5 rounded-xl border p-4",
          TONE[tone].box,
          className,
        )}
        {...props}
      >
        <Icon className="h-5 w-5 shrink-0" />
        <V2Text
          variant="body-sm"
          className={cn("font-medium", TONE[tone].text)}
        >
          {children}
        </V2Text>
      </div>
    );
  },
);
V2AlertBanner.displayName = "V2AlertBanner";
