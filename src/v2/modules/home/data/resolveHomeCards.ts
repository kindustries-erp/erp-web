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

/** Chọn trang đích và trạng thái khóa của từng thẻ, theo đúng quy tắc của menu. */
export function resolveHomeCards(
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): HomeResolvedCard[] {
  const menu = new Map(
    sections.flatMap((sec) => flattenMenu(sec.items)).map((it) => [it.id, it]),
  );
  return HOME_LANES.flatMap((lane) =>
    lane.cards.flatMap((card) => {
      const v2 = card.v2Id ? menu.get(card.v2Id) : undefined;
      const usesV2 = v2 && (viewer.isAdmin || !v2.adminOnly);
      const target = usesV2 ? v2 : menu.get(card.id);
      if (!target) return [];
      return [
        {
          id: card.id,
          laneId: lane.id,
          target,
          lock: lockReason(target, viewer),
        },
      ];
    }),
  );
}
