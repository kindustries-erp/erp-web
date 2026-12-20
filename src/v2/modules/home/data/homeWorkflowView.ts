import { normalizeSearchText } from "@/v2/shared/utils/v2SearchNormalize";
import type { HomeCardGuide } from "../guide/homeGuide.type";
import type { HomeMenuSection, HomeResolvedCard } from "../home.type";
import { HOME_EDGES } from "./homeFlows.data";
import { HOME_COLUMNS, HOME_LANES } from "./homeLayout.data";

export type HomeColumnId = (typeof HOME_COLUMNS)[number];

export interface HomeViewCard extends HomeResolvedCard {
  label: string;
  purpose?: string;
  column: HomeColumnId;
  stageLabel: string;
}

export interface HomeLaneGroup {
  id: string;
  title: string;
  tone: (typeof HOME_LANES)[number]["tone"];
  cards: HomeViewCard[];
  unlockedCount: number;
  totalCount: number;
}

export interface HomeStageColumn {
  id: HomeColumnId;
  title: string;
  stepNumber: number;
  cards: HomeViewCard[];
}

export type TranslateFn = (key: string, fallback?: string) => string;

const cardColumnMap = new Map<string, HomeColumnId>(
  HOME_LANES.flatMap((lane) => lane.cards.map((c) => [c.id, c.column])),
);

const cardLaneMap = new Map<string, string>(
  HOME_LANES.flatMap((lane) => lane.cards.map((c) => [c.id, lane.id])),
);

export function getFlowCardIds(flowId: string): Set<string> {
  const ids = new Set<string>();
  for (const edge of HOME_EDGES) {
    if (edge.flows?.includes(flowId)) {
      ids.add(edge.source);
      ids.add(edge.target);
    }
  }
  return ids;
}

export function getFlowLaneIds(flowId: string): Set<string> {
  const laneIds = new Set<string>();
  for (const cardId of getFlowCardIds(flowId)) {
    const laneId = cardLaneMap.get(cardId);
    if (laneId) laneIds.add(laneId);
  }
  return laneIds;
}

export function buildHomeViewCards(
  cards: HomeResolvedCard[],
  t: TranslateFn,
  guides: HomeCardGuide[] = [],
): HomeViewCard[] {
  const guideById = new Map(guides.map((g) => [g.id, g]));
  return cards.map((card) => {
    const column = cardColumnMap.get(card.id) ?? "process";
    return {
      ...card,
      label: t(card.target.labelKey, card.target.fallback),
      purpose: guideById.get(card.id)?.purpose,
      column,
      stageLabel: t(`v2.home.columns.${column}`, column),
    };
  });
}

export function buildHomeLaneGroups(
  sections: HomeMenuSection[],
  viewCards: HomeViewCard[],
  query: string,
  t: TranslateFn,
  activeLaneId?: string | null,
): HomeLaneGroup[] {
  const normalized = normalizeSearchText(query.trim());
  const sectionById = new Map(sections.map((s) => [s.id, s]));

  return HOME_LANES.filter((lane) => !activeLaneId || lane.id === activeLaneId)
    .map((lane) => {
      const section = sectionById.get(lane.id);
      const title = t(section?.labelKey ?? "", section?.fallback ?? lane.id);
      const allLaneCards = viewCards.filter((c) => c.laneId === lane.id);
      const matchesTitle =
        normalized !== "" && normalizeSearchText(title).includes(normalized);
      const filteredCards =
        normalized === "" || matchesTitle
          ? allLaneCards
          : allLaneCards.filter((c) =>
              normalizeSearchText(c.label).includes(normalized),
            );
      return {
        id: lane.id,
        title,
        tone: lane.tone,
        cards: filteredCards,
        unlockedCount: allLaneCards.filter((c) => !c.lock).length,
        totalCount: allLaneCards.length,
      };
    })
    .filter((group) => group.cards.length > 0);
}

export function buildHomeStageColumns(
  viewCards: HomeViewCard[],
  query: string,
  t: TranslateFn,
  filter: { laneId?: string | null; flowId?: string | null },
): HomeStageColumn[] {
  const normalized = normalizeSearchText(query.trim());
  const flowIds = filter.flowId ? getFlowCardIds(filter.flowId) : null;

  const scoped = viewCards.filter((card) => {
    if (filter.laneId && card.laneId !== filter.laneId) return false;
    if (flowIds && !flowIds.has(card.id)) return false;
    if (normalized && !normalizeSearchText(card.label).includes(normalized)) {
      return false;
    }
    return true;
  });

  const nonEmptyColumns = HOME_COLUMNS.map((col) => ({
    id: col,
    title: t(`v2.home.columns.${col}`, col),
    cards: scoped.filter((c) => c.column === col),
  })).filter((col) => col.cards.length > 0);

  return nonEmptyColumns.map((col, idx) => ({
    ...col,
    stepNumber: idx + 1,
  }));
}
