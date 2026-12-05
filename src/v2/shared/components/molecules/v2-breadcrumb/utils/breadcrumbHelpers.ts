import type { LucideIcon } from "lucide-react";
import type { V2NavSectionData } from "@/v2/shared/types";
import type {
  V2BreadcrumbItem,
  V2BreadcrumbMenuData,
} from "../V2Breadcrumb.type";

export interface BreadcrumbNavItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  href?: string;
  children?: BreadcrumbNavItem[];
}

export interface BreadcrumbNavSection<
  TItem extends BreadcrumbNavItem = BreadcrumbNavItem,
> {
  id: string;
  label?: string;
  items: TItem[];
}

export interface ResolveBreadcrumbsOptions<
  TItem extends BreadcrumbNavItem = BreadcrumbNavItem,
> {
  /** Callback khi người dùng bấm vào node cha trung gian trên breadcrumb */
  onNavigate?: (item: TItem) => void;
  /** Truyền vào thì mỗi cấp có popover menu gồm các mục ngang hàng với cấp đó */
  onMenuNavigate?: (item: { id: string }) => void;
}

const PRESERVED_ACRONYMS = new Set([
  "HR",
  "IT",
  "ERP",
  "BOM",
  "VAT",
  "API",
  "UI",
]);

function normalizeUppercaseSegment(segment: string): string {
  const trimmed = segment.trim();
  if (!trimmed) return trimmed;
  if (PRESERVED_ACRONYMS.has(trimmed)) return trimmed;

  const lower = trimmed.toLocaleLowerCase("vi");
  return lower.charAt(0).toLocaleUpperCase("vi") + lower.slice(1);
}

/**
 * Chuẩn hóa nhãn breadcrumb khi nguồn dữ liệu (ví dụ section sidebar) đang viết hoa toàn bộ.
 * Giữ nguyên các chuỗi mixed-case và các từ viết tắt chuẩn (HR, ERP, BOM, VAT...).
 */
export function formatBreadcrumbLabel(label: string): string {
  const trimmed = label.trim();
  if (!trimmed) return label;

  const hasLetters = /\p{L}/u.test(trimmed);
  const isAllUpper =
    hasLetters &&
    trimmed === trimmed.toLocaleUpperCase("vi") &&
    trimmed !== trimmed.toLocaleLowerCase("vi");

  if (!isAllUpper) return label;

  if (trimmed.includes("/")) {
    return trimmed
      .split("/")
      .map((part) => normalizeUppercaseSegment(part))
      .join(" / ");
  }

  return normalizeUppercaseSegment(trimmed);
}

function findNavPath<TItem extends BreadcrumbNavItem>(
  items: TItem[],
  targetId: string,
): TItem[] | null {
  for (const item of items) {
    if (item.id === targetId) {
      return [item];
    }
    if (item.children && item.children.length > 0) {
      const childPath = findNavPath(item.children as TItem[], targetId);
      if (childPath) {
        return [item, ...childPath];
      }
    }
  }
  return null;
}

/** Các mục ở cấp cao nhất: mỗi phân hệ là một mục; phân hệ không nhãn góp thẳng trang của nó. */
function toSectionLevelItems(
  sections: BreadcrumbNavSection[],
): BreadcrumbNavItem[] {
  return sections.flatMap((section) => {
    const label = section.label?.trim();
    if (!label) return section.items;
    if (section.items.length === 0) return [];
    const first = section.items[0];
    return [
      {
        id: section.id,
        label,
        icon: first.icon ?? first.children?.[0]?.icon,
        children: section.items,
      },
    ];
  });
}

/**
 * Tự động dựng danh sách breadcrumb theo đúng độ sâu cây menu (Section → Group → Item).
 * Chuẩn hóa chữ hoa ở section label và giữ nguyên node cuối là trang hiện hành.
 */
export function resolveV2BreadcrumbsFromSections<
  TItem extends BreadcrumbNavItem = BreadcrumbNavItem,
>(
  sections: BreadcrumbNavSection<TItem>[],
  activeNavId?: string,
  options?: ResolveBreadcrumbsOptions<TItem>,
): V2BreadcrumbItem[] {
  if (!activeNavId || !sections || sections.length === 0) return [];

  for (const section of sections) {
    const path = findNavPath(section.items, activeNavId);
    if (!path) continue;

    const result: V2BreadcrumbItem[] = [];
    const onMenuNavigate = options?.onMenuNavigate;
    const buildMenu = (
      id: string,
      label: string | undefined,
      items: BreadcrumbNavItem[],
      activeId: string,
    ): { menu?: V2BreadcrumbMenuData } =>
      onMenuNavigate
        ? {
            menu: {
              section: { id, label, items } as unknown as V2NavSectionData,
              activeId,
              currentId: activeNavId,
              onNavigate: onMenuNavigate,
            },
          }
        : {};

    if (section.label?.trim()) {
      result.push({
        label: formatBreadcrumbLabel(section.label),
        ...buildMenu(
          "breadcrumb-sections",
          undefined,
          toSectionLevelItems(sections),
          section.id,
        ),
      });
    }

    path.forEach((node, index) => {
      const isLast = index === path.length - 1;
      const parent = path[index - 1];
      const crumb: V2BreadcrumbItem = {
        label: formatBreadcrumbLabel(node.label),
        icon: node.icon,
        ...buildMenu(
          parent?.id ?? section.id,
          parent?.label ?? section.label,
          parent?.children ?? section.items,
          node.id,
        ),
      };

      if (!isLast) {
        crumb.href = options?.onNavigate ? undefined : node.href;
        crumb.onClick = options?.onNavigate
          ? () => options.onNavigate!(node)
          : undefined;
      }
      result.push(crumb);
    });

    return result;
  }

  return [];
}
