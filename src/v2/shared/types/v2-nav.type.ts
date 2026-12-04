import type { LucideIcon } from "lucide-react";

export interface V2NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  href: string;
  badgeCount?: number;
  children?: V2NavItem[];
  defaultOpen?: boolean;
}

export interface V2NavSectionData {
  id: string;
  label?: string;
  items: V2NavItem[];
}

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
