import type { LucideIcon } from "lucide-react";

export interface V2NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  badgeCount?: number;
  children?: V2NavItem[];
  defaultOpen?: boolean;
  isV2?: boolean;
}

export interface V2NavVersionGroups<
  T extends Pick<V2NavItem, "id" | "isV2"> = V2NavItem,
> {
  v1Items: T[];
  v2Items: T[];
  hasBoth: boolean;
}

/** Tách danh sách menu item thành 2 nhóm V1 và V2 để chèn divider khi có cả hai. */
export function splitNavItemsByVersion<
  T extends Pick<V2NavItem, "id" | "isV2">,
>(items: T[]): V2NavVersionGroups<T> {
  const v1Items: T[] = [];
  const v2Items: T[] = [];
  for (const item of items) {
    if (item.isV2 || item.id.endsWith("-v2")) {
      v2Items.push(item);
    } else {
      v1Items.push(item);
    }
  }
  return {
    v1Items,
    v2Items,
    hasBoth: v1Items.length > 0 && v2Items.length > 0,
  };
}

export interface V2NavSectionData {
  id: string;
  label?: string;
  /** Phân hệ có trang quy trình (`/workflow?group=`): bấm tên nhóm mở trang đó. */
  processGroup?: string;
  items: V2NavItem[];
}

/** Tiền tố id của mục "Quy trình" chèn vào danh mục mobile (`workflow:<group>`). */
export const V2_PROCESS_NAV_PREFIX = "workflow:";

export const buildV2ProcessNavId = (group: string): string =>
  `${V2_PROCESS_NAV_PREFIX}${group}`;

/** Trả về `group` nếu id là mục "Quy trình", ngược lại `null`. */
export const parseV2ProcessNavId = (id: string): string | null =>
  id.startsWith(V2_PROCESS_NAV_PREFIX)
    ? id.slice(V2_PROCESS_NAV_PREFIX.length) || null
    : null;

/** Token class trạng thái active/idle dùng chung cho Top-Nav & Mega-Menu */
export const V2_TOP_NAV_ITEM_ACTIVE_CLASS =
  "bg-[color:var(--sidebar-active-bg,var(--surface-hover))] text-foreground font-semibold";
export const V2_TOP_NAV_ITEM_IDLE_CLASS =
  "text-foreground/85 hover:bg-surface-hover hover:text-foreground font-medium";

/** Chuẩn hóa nhãn phân hệ toàn chữ hoa (VD: "BÁN HÀNG" -> "Bán hàng") cho Top-Nav & Mega-Menu */
export function formatV2TopNavLabel(label?: string): string {
  const trimmed = label?.trim() ?? "";
  if (!trimmed) return "";
  const isAllCaps =
    trimmed === trimmed.toLocaleUpperCase("vi-VN") &&
    trimmed !== trimmed.toLocaleLowerCase("vi-VN");
  if (!isAllCaps) return trimmed;
  return trimmed
    .toLocaleLowerCase("vi-VN")
    .split(/(\s*\/\s*)/)
    .map((part, idx) =>
      idx % 2 === 1
        ? part
        : part.charAt(0).toLocaleUpperCase("vi-VN") + part.slice(1),
    )
    .join("");
}
