import type * as React from "react";
import { V2Text } from "@/v2/shared/components";

export interface ReconciliationToolbarTitleProps {
  title: string;
  subtitle: string;
}

/** Tên kỳ và giờ lấy số liệu; chữ dài thì cắt để không đè ô tìm trên điện thoại. */
export const ReconciliationToolbarTitle: React.FC<
  ReconciliationToolbarTitleProps
> = ({ title, subtitle }) => (
  <div className="min-w-0 max-w-[45vw] md:max-w-xs">
    <V2Text as="h1" variant="body-sm" weight="semibold" truncate>
      {title}
    </V2Text>
    <V2Text as="p" variant="caption" color="muted" truncate title={subtitle}>
      {subtitle}
    </V2Text>
  </div>
);
ReconciliationToolbarTitle.displayName = "ReconciliationToolbarTitle";
