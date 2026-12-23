import type {
  HomeLockReason,
  HomeMenuItem,
  HomeMenuSection,
  HomeResolvedCard,
  HomeViewer,
} from "../home.type";
import { HOME_LANES } from "./homeLayout.data";

/** Các trang thật trong menu (mục có mục con thì chỉ lấy mục con), trừ chính trang chủ. */
export const flattenMenu = (items: HomeMenuItem[]): HomeMenuItem[] =>
  items.flatMap((item) => {
    if (item.landing) return [];
    return item.children ? flattenMenu(item.children) : [item];
  });

function lockReason(
  item: HomeMenuItem,
  viewer: HomeViewer,
): HomeLockReason | undefined {
  if (item.personalOnly && viewer.isImpersonating) return "impersonating";
  if (item.adminOnly && !viewer.isAdmin) return "permission";
  return viewer.can(item.permission) ? undefined : "permission";
}

/** Mọi trang thật của menu theo id. */
export const buildMenuIndex = (
  sections: HomeMenuSection[],
): Map<string, HomeMenuItem> =>
  new Map(
    sections.flatMap((sec) => flattenMenu(sec.items)).map((it) => [it.id, it]),
  );

/**
 * Trang đích và trạng thái khóa của một thẻ. Bản v2 `adminOnly` chỉ dẫn admin tới,
 * còn lại thì mọi người. Dùng chung cho Trang chủ và trang quy trình.
 */
export function resolveCardTarget(
  menu: Map<string, HomeMenuItem>,
  card: { id: string; v2Id?: string },
  viewer: HomeViewer,
): { target: HomeMenuItem; lock?: HomeLockReason } | undefined {
  const v2 = card.v2Id ? menu.get(card.v2Id) : undefined;
  const usesV2 = v2 && (viewer.isAdmin || !v2.adminOnly);
  const target = usesV2 ? v2 : menu.get(card.id);
  return target ? { target, lock: lockReason(target, viewer) } : undefined;
}

/** Chọn trang đích và trạng thái khóa của từng thẻ, theo đúng quy tắc của menu. */
export function resolveHomeCards(
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): HomeResolvedCard[] {
  const menu = buildMenuIndex(sections);
  return HOME_LANES.flatMap((lane) =>
    lane.cards.flatMap((card) => {
      const resolved = resolveCardTarget(menu, card, viewer);
      return resolved ? [{ id: card.id, laneId: lane.id, ...resolved }] : [];
    }),
  );
}
