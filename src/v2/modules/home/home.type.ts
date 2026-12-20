import type { LucideIcon } from "lucide-react";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

/** Phần cấu hình menu mà trang chủ cần; tầng app truyền menu thật vào. */
export interface HomeMenuItem {
  id: string;
  labelKey: string;
  fallback: string;
  href: string;
  icon: LucideIcon;
  permission?: V2PermissionRequirement;
  adminOnly?: boolean;
  personalOnly?: boolean;
  landing?: boolean;
  children?: HomeMenuItem[];
}

export interface HomeMenuSection {
  id: string;
  labelKey?: string;
  fallback?: string;
  items: HomeMenuItem[];
}

/** Người đang xem: quyết định trang đích và thẻ nào bị khóa. */
export interface HomeViewer {
  isAdmin: boolean;
  isImpersonating: boolean;
  can: (requirement?: V2PermissionRequirement) => boolean;
}

export type HomeLockReason = "permission" | "impersonating";

/** Một thẻ đã chọn xong trang đích theo người xem. */
export interface HomeResolvedCard {
  /** Id thẻ trên sơ đồ, không đổi theo người xem. */
  id: string;
  laneId: string;
  /** Trang sẽ mở. */
  target: HomeMenuItem;
  lock?: HomeLockReason;
}
