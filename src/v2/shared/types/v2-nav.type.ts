import type { LucideIcon } from "lucide-react";
import {
  resolveV2PageBranchScope,
  type V2BranchScopeOption,
} from "@/v2/shared/utils/v2PageBranchScope";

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

/** Tiền tố id của mục menu mở một trang dùng chung kèm chi nhánh (`branch:<khóa nhóm>:<pageKey>`). */
export const V2_BRANCH_NAV_PREFIX = "branch:";

export const buildV2BranchNavId = (branch: string, page: string): string =>
  `${V2_BRANCH_NAV_PREFIX}${branch}:${page}`;

/** Trả về chi nhánh và trang nếu id là mục menu theo chi nhánh, ngược lại `null`. */
export const parseV2BranchNavId = (
  id: string,
): { branch: string; page: string } | null => {
  if (!id.startsWith(V2_BRANCH_NAV_PREFIX)) return null;
  const rest = id.slice(V2_BRANCH_NAV_PREFIX.length);
  const cut = rest.indexOf(":");
  if (cut <= 0 || cut === rest.length - 1) return null;
  return { branch: rest.slice(0, cut), page: rest.slice(cut + 1) };
};

/**
 * Mục menu đang chọn: mục theo chi nhánh khi URL có `?branch=` khớp, hoặc khi mục trang thường
 * không có trên menu (người bị giới hạn chi nhánh chỉ thấy mục trong nhóm đơn vị).
 */
export function resolveV2ActiveNavId(
  sections: readonly { items: readonly V2NavItem[] }[],
  page: string,
  branchParam: string | null,
  branches: readonly V2BranchScopeOption[] = [],
): string {
  const ids: string[] = [];
  const walk = (items: readonly V2NavItem[]) =>
    items.forEach((item) => {
      ids.push(item.id);
      if (item.children) walk(item.children);
    });
  sections.forEach((section) => walk(section.items));
  const scoped = ids.filter((id) => parseV2BranchNavId(id)?.page === page);
  if (!scoped.length) return page;
  const wanted = (branchParam ?? "").trim().toLocaleUpperCase("vi");
  const branchOf = (id: string) => parseV2BranchNavId(id)!.branch;
  const branchIdOf = (branch: string | null) =>
    resolveV2PageBranchScope(branches, branch)?.id;
  // Link cũ (`?branch=PQ01`) hoặc id chi nhánh: so theo chi nhánh đang gắn với nhóm.
  const wantedId = branchIdOf(branchParam);
  const match = wanted
    ? (scoped.find((id) => branchOf(id).toLocaleUpperCase("vi") === wanted) ??
      scoped.find((id) => wantedId && branchIdOf(branchOf(id)) === wantedId))
    : undefined;
  if (match) return match;
  return ids.includes(page) ? page : scoped[0];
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
