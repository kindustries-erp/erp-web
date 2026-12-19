import type { WorkflowCanvasText } from "@/v2/core/workflow";
import { ERP_HOME_EDGES, ERP_HOME_FLOWS } from "../data/erpHomeFlows.data";
import { ERP_HOME_LANES } from "../data/erpHomeLayout.data";
import type { ErpHomeMenuSection, ErpHomeResolvedCard } from "../erpHome.type";
import { ERP_HOME_GUIDES } from "./erpHomeGuide.data";
import type {
  ErpHomeCardGuide,
  ErpHomeGuideFlow,
  ErpHomeGuideLink,
} from "./erpHomeGuide.type";

export type Translate = (key: string, fallback?: string) => string;

interface GuideContext {
  sections: ErpHomeMenuSection[];
  cards: ErpHomeResolvedCard[];
  locale: "vi" | "en";
  isAdmin: boolean;
  t: Translate;
}

/** Ghép nội dung hướng dẫn với tên trang, phân hệ và các luồng lấy từ mũi tên của sơ đồ. */
export function buildErpHomeGuides({
  sections,
  cards,
  locale,
  isAdmin,
  t,
}: GuideContext): ErpHomeCardGuide[] {
  const text = ({ key, fallback }: WorkflowCanvasText) => t(key, fallback);
  const titles = new Map(
    cards.map(({ id, target }) => [id, t(target.labelKey, target.fallback)]),
  );
  const edges = ERP_HOME_EDGES.filter(
    (edge) => titles.has(edge.source) && titles.has(edge.target),
  );
  const toLink = (id: string): ErpHomeGuideLink => ({
    id,
    title: titles.get(id) ?? id,
  });

  const flows = ERP_HOME_FLOWS.map((flow) => {
    const flowEdges = edges.filter((edge) => edge.flows?.includes(flow.id));
    const sources = [...new Set(flowEdges.map((edge) => edge.source))];
    const guideFlow: ErpHomeGuideFlow = {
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
    const entry = ERP_HOME_GUIDES[locale][id];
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
export function collectFlows(guides: ErpHomeCardGuide[]): ErpHomeGuideFlow[] {
  const byId = new Map(
    guides.flatMap((guide) => guide.flows).map((flow) => [flow.id, flow]),
  );
  return ERP_HOME_FLOWS.flatMap((flow) => byId.get(flow.id) ?? []);
}

/** Các phân hệ có hướng dẫn, theo thứ tự trên sơ đồ. */
export function groupByLane(
  guides: ErpHomeCardGuide[],
): { id: string; title: string; guides: ErpHomeCardGuide[] }[] {
  return ERP_HOME_LANES.map((lane) => {
    const laneGuides = guides.filter((guide) => guide.laneId === lane.id);
    return {
      id: lane.id,
      title: laneGuides[0]?.laneTitle ?? lane.id,
      guides: laneGuides,
    };
  }).filter((lane) => lane.guides.length > 0);
}
