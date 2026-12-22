import type { WorkflowCanvasText } from "@/v2/core/workflow";
import { HOME_EDGES, HOME_FLOWS } from "../data/homeFlows.data";
import { HOME_LANES } from "../data/homeLayout.data";
import type { HomeMenuSection, HomeResolvedCard } from "../home.type";
import { HOME_GUIDES } from "./homeGuide.data";
import type {
  HomeCardGuide,
  HomeGuideFlow,
  HomeGuideLink,
} from "./homeGuide.type";

export type Translate = (key: string, fallback?: string) => string;

interface GuideContext {
  sections: HomeMenuSection[];
  cards: HomeResolvedCard[];
  locale: "vi" | "en";
  isAdmin: boolean;
  t: Translate;
}

/** Ghép nội dung hướng dẫn với tên trang, phân hệ và các luồng lấy từ mũi tên của sơ đồ. */
export function buildHomeGuides({
  sections,
  cards,
  locale,
  isAdmin,
  t,
}: GuideContext): HomeCardGuide[] {
  const text = ({ key, fallback }: WorkflowCanvasText) => t(key, fallback);
  const titles = new Map(
    cards.map(({ id, target }) => [id, t(target.labelKey, target.fallback)]),
  );
  const edges = HOME_EDGES.filter(
    (edge) => titles.has(edge.source) && titles.has(edge.target),
  );
  const toLink = (id: string): HomeGuideLink => ({
    id,
    title: titles.get(id) ?? id,
  });

  const flows = HOME_FLOWS.map((flow) => {
    const flowEdges = edges.filter((edge) => edge.flows?.includes(flow.id));
    const sources = [...new Set(flowEdges.map((edge) => edge.source))];
    const guideFlow: HomeGuideFlow = {
      id: flow.id,
      letter: flow.letter,
      title: text(flow.title),
      description: text(flow.description),
      steps: sources.map((source) => ({
        from: toLink(source).title,
        to: flowEdges
          .filter((edge) => edge.source === source)
          .map((edge) => toLink(edge.target).title)
          .join(", "),
      })),
    };
    return {
      guideFlow,
      cardIds: new Set(flowEdges.flatMap((e) => [e.source, e.target])),
    };
  });

  return cards.flatMap(({ id, laneId }) => {
    const entry = HOME_GUIDES[locale][id];
    if (!entry) return [];
    const section = sections.find((sec) => sec.id === laneId);
    return [
      {
        id,
        title: toLink(id).title,
        laneId,
        laneTitle: t(section?.labelKey ?? laneId, section?.fallback ?? laneId),
        purpose: entry.purpose,
        steps: entry.steps,
        notes: [...entry.notes, ...((isAdmin && entry.adminNotes) || [])],
        previous: edges
          .filter((edge) => edge.target === id)
          .map((edge) => toLink(edge.source)),
        next: edges
          .filter((edge) => edge.source === id)
          .map((edge) => toLink(edge.target)),
        flows: flows
          .filter((flow) => flow.cardIds.has(id))
          .map((flow) => flow.guideFlow),
      },
    ];
  });
}

/** Các luồng khác nhau trong danh sách hướng dẫn, theo thứ tự A, B, C… */
export function collectFlows(guides: HomeCardGuide[]): HomeGuideFlow[] {
  const byId = new Map(
    guides.flatMap((guide) => guide.flows).map((flow) => [flow.id, flow]),
  );
  return HOME_FLOWS.flatMap((flow) => byId.get(flow.id) ?? []);
}

/** Các phân hệ có hướng dẫn, theo thứ tự trên sơ đồ. */
export function groupByLane(
  guides: HomeCardGuide[],
): { id: string; title: string; guides: HomeCardGuide[] }[] {
  return HOME_LANES.map((lane) => {
    const laneGuides = guides.filter((guide) => guide.laneId === lane.id);
    return {
      id: lane.id,
      title: laneGuides[0]?.laneTitle ?? lane.id,
      guides: laneGuides,
    };
  }).filter((lane) => lane.guides.length > 0);
}
