import type { V2MultiUserItem } from "./V2MultiUsers.type";

export const normalizeSearch = (val: string): string =>
  val
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .trim();

export const formatUserTooltip = (u: V2MultiUserItem): string =>
  u.name && u.email ? `${u.name} (${u.email})` : u.name || u.email || u.id;

export const filterMultiUsers = (
  users: V2MultiUserItem[],
  search: string,
): V2MultiUserItem[] => {
  const q = normalizeSearch(search);
  if (!q) return users;
  return users.filter(
    (u) =>
      normalizeSearch(u.name || "").includes(q) ||
      normalizeSearch(u.email || "").includes(q),
  );
};
