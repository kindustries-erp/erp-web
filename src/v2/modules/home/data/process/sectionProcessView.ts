import type {
  WorkflowCardAction,
  WorkflowCardActions,
} from "@/v2/core/workflow";
import type { HomeViewCard } from "../homeWorkflowView";
import type { SectionProcessCard } from "./buildSectionProcess";
import { findPageTabByKey, pageTabLabelKey } from "./pageTabs.data";
import type { SectionProcessCanvas } from "./sectionProcessCanvas";

type Translate = (
  key: string,
  options?: string | Record<string, unknown>,
) => string;

/** Đường dẫn của thẻ; có tab thì thay tham số `tab` sẵn có của mục menu, `query` ghi thêm. */
export function cardHref(
  card: Pick<SectionProcessCard, "tab" | "target"> & {
    query?: Record<string, string>;
  },
): string {
  const extra = Object.entries(card.query ?? {});
  if (!card.tab && extra.length === 0) return card.target.href;
  const [path, search = ""] = card.target.href.split("?");
  const params = new URLSearchParams(search);
  if (card.tab) params.set("tab", card.tab);
  for (const [key, value] of extra) params.set(key, value);
  return `${path}?${params.toString()}`;
}

/** Thẻ của một tab đã khai báo trong `PAGE_TABS` thì mang tên tab, không thì tên trang. */
export const cardLabel = (card: SectionProcessCard, t: Translate): string => {
  const tab = findPageTabByKey(card.target.id, card.tab);
  return tab
    ? t(pageTabLabelKey(tab), tab.fallback)
    : t(card.target.labelKey, card.target.fallback);
};

/** Thẻ theo kiểu `HomeWorkflowCard` dùng; `id` là khóa thẻ (trang + tab). */
export const toViewCard = (
  card: SectionProcessCard,
  laneId: string,
  t: Translate,
): HomeViewCard => ({
  id: card.key,
  laneId,
  column: "process",
  stageLabel: "",
  label: cardLabel(card, t),
  target: card.target,
  lock: card.lock,
});

/** Hành động bấm của thẻ: mở trang kèm tab, hoặc khóa kèm lý do. */
export const toCardAction = (
  card: SectionProcessCard,
  t: Translate,
  onNavigate: (pageId: string, tab?: string) => void,
): WorkflowCardAction => ({
  icon: card.target.icon,
  ...(card.lock
    ? { locked: true, lockedReason: t(`v2.home.locked.${card.lock}`) }
    : {
        href: cardHref(card),
        onActivate: () => onNavigate(card.target.id, card.tab),
        openLabel: t("v2.home.openLabel", { title: cardLabel(card, t) }),
      }),
});

/**
 * Hành động của mọi thẻ trên sơ đồ quy trình: thẻ trang mở trang kèm tab, thẻ nguồn mở
 * trang đầu tiên của phân hệ nguồn, bước chưa có chức năng thì khóa kèm lý do.
 */
export function toCanvasActions(
  built: Pick<SectionProcessCanvas, "cards" | "sources" | "missing">,
  t: Translate,
  onNavigate: (pageId: string, tab?: string) => void,
): WorkflowCardActions {
  const actions: WorkflowCardActions = {};
  for (const [id, card] of built.cards)
    actions[id] = toCardAction(card, t, onNavigate);
  for (const [id, source] of built.sources) {
    const page = source.firstPage;
    actions[id] = page
      ? {
          icon: page.icon,
          href: page.href,
          onActivate: () => onNavigate(page.id),
          openLabel: t("v2.home.openLabel", {
            title: t(
              source.section.labelKey ?? "",
              source.section.fallback ?? source.id,
            ),
          }),
        }
      : { locked: true, lockedReason: t("v2.home.locked.permission") };
  }
  for (const id of built.missing)
    actions[id] = {
      locked: true,
      lockedReason: t("v2.home.process.status.missing"),
    };
  return actions;
}
