import { PERMISSION_GROUPS } from "../../../domain/data/permissionGroups.data";
import type {
  GroupedResource,
  ResourceItem,
} from "../../../domain/entities/permission";

/** Chuẩn hóa chuỗi tiếng Việt không dấu, chữ thường để tìm kiếm linh hoạt. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();
}

/** Gom nhóm tài nguyên và lọc theo từ khóa (tên hiển thị, mã resource hoặc tên nhóm). */
export function buildFilteredResourceGroups(
  rawResources: ResourceItem[],
  searchQuery: string,
  t: (key: string, fallback?: string) => string,
): GroupedResource[] {
  const resources = rawResources.map((item) => ({
    ...item,
    label: t(`v2.rbacRoles.resources.${item.resource}`, item.label),
  }));
  const groups: GroupedResource[] = [];
  const matchedKeys = new Set<string>();

  for (const group of PERMISSION_GROUPS) {
    const groupItems: ResourceItem[] = [];
    for (const resKey of group.resources) {
      const found = resources.find((r) => r.resource === resKey);
      if (found) {
        groupItems.push(found);
        matchedKeys.add(resKey);
      }
    }
    if (groupItems.length > 0) {
      groups.push({
        groupKey: group.groupKey,
        label: t(`v2.rbacRoles.groups.${group.groupKey}`, group.label),
        items: groupItems,
      });
    }
  }

  const remainingItems = resources.filter((r) => !matchedKeys.has(r.resource));
  if (remainingItems.length > 0) {
    groups.push({
      groupKey: "other",
      label: t("v2.rbacRoles.groups.other", "Tài nguyên khác"),
      items: remainingItems,
    });
  }

  const normalizedQuery = normalizeSearchText(searchQuery);
  if (!normalizedQuery) return groups;

  return groups
    .map((group) => {
      const groupMatch = normalizeSearchText(group.label).includes(
        normalizedQuery,
      );
      if (groupMatch) return group;
      const items = group.items.filter(
        (item) =>
          normalizeSearchText(item.label).includes(normalizedQuery) ||
          normalizeSearchText(item.resource).includes(normalizedQuery),
      );
      return { ...group, items };
    })
    .filter((group) => group.items.length > 0);
}
