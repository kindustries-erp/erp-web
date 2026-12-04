import type * as React from "react";

export enum V2AlertBannerTone {
  DESTRUCTIVE = "destructive",
  WARNING = "warning",
}

export interface V2AlertBannerProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Mặc định `destructive` (banner lỗi); `warning` cho nhắc nhở chưa lưu, cần chú ý */
  tone?: V2AlertBannerTone;
}
