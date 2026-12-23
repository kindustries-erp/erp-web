import {
  WORKFLOW_BUSINESS_COLORS,
  type WorkflowCanvasEdge,
  type WorkflowCanvasFlow,
} from "@/v2/core/workflow";
import type { HomeMenuItem, HomeMenuSection } from "../../home.type";
import { HOME_EDGES } from "../homeFlows.data";
import { HOME_LANES } from "../homeLayout.data";
import type {
  SectionProcessCard,
  SectionProcessIntent,
} from "./buildSectionProcess";

/** Phân hệ đưa chứng từ vào phân hệ đang xem. */
export interface ProcessSource {
  id: string;
  section: HomeMenuSection;
  firstPage?: HomeMenuItem;
}

export const sourceNodeId = (sectionId: string) => `source/${sectionId}`;

const FLOW_COLORS = Object.values(WORKFLOW_BUSINESS_COLORS);

const laneOfCard = (cardId: string) =>
  HOME_LANES.find((lane) =>
    lane.cards.some((c) => c.id === cardId || c.v2Id === cardId),
  )?.id;
const defId = (card: SectionProcessCard) => card.key.split(":")[0];

type Cards = Map<string, SectionProcessCard>;

/** Mũi tên của sơ đồ quy trình: nguồn vào bước đầu, rồi bước trước sang bước sau. */
export function buildProcessEdges(
  sources: ProcessSource[],
  stepCells: { id: string }[][],
  cards: Cards,
): WorkflowCanvasEdge[] {
  const edges = new Map<string, WorkflowCanvasEdge>();
  const link = (source: string, target: string) =>
    edges.set(`${source}__${target}`, {
      id: `${source}__${target}`,
      source,
      target,
    });
  // Nguồn → thẻ ở bước đầu: chỉ nối khi HOME_EDGES có mũi tên từ phân hệ nguồn tới trang đó.
  for (const source of sources) {
    for (const draft of stepCells[0] ?? []) {
      const card = cards.get(draft.id);
      const backed =
        card &&
        HOME_EDGES.some(
          (e) => laneOfCard(e.source) === source.id && e.target === defId(card),
        );
      if (backed) link(sourceNodeId(source.id), draft.id);
    }
  }
  // Bước trước → bước sau: cùng trang thì nối một-một; không thì nhận từ thẻ cùng phòng ban
  // của bước trước; bước trước không có phòng ban đó thì nhận từ mọi thẻ.
  for (let i = 1; i < stepCells.length; i += 1) {
    const previous = stepCells[i - 1];
    for (const draft of stepCells[i]) {
      const card = cards.get(draft.id);
      const same = previous.filter(
        (p) => card && cards.get(p.id)?.target.id === card.target.id,
      );
      const peers = previous.filter(
        (p) =>
          card?.department && cards.get(p.id)?.department === card.department,
      );
      const from = same.length ? same : peers.length ? peers : previous;
      for (const source of from) link(source.id, draft.id);
    }
  }
  return [...edges.values()];
}

/**
 * Mỗi câu "Tôi muốn…" có trang đích trên sơ đồ thành một luồng; mũi tên dẫn tới thẻ đích
 * được gắn id câu (sửa trực tiếp `edges`). Câu không có thẻ nào trên sơ đồ thì không có luồng.
 */
export function buildIntentFlows(
  intents: SectionProcessIntent[],
  cards: Cards,
  sources: ProcessSource[],
  edges: WorkflowCanvasEdge[],
  titles: Record<string, string>,
): WorkflowCanvasFlow[] {
  const nodeIds = [...cards.keys()];
  const flows: WorkflowCanvasFlow[] = [];
  for (const intent of intents) {
    const keys = new Set(intent.targets.map((target) => target.key));
    // Câu trỏ tới cả trang (không nêu tab) thì sáng mọi thẻ tab của trang đó.
    const pages = new Set(
      intent.targets.filter((t) => !t.tab).map((t) => defId(t)),
    );
    const lit = new Set(
      nodeIds.filter((id) => {
        const card = cards.get(id);
        return card && (keys.has(card.key) || pages.has(defId(card)));
      }),
    );
    // Trang đích nằm ở phân hệ nguồn (ví dụ đề nghị mua của Garage): sáng thẻ nguồn đó.
    for (const target of intent.targets) {
      const lane = laneOfCard(defId(target));
      if (lane && sources.some((s) => s.id === lane))
        lit.add(sourceNodeId(lane));
    }
    if (lit.size === 0) continue;
    for (const edge of edges) {
      if (lit.has(edge.target)) edge.flows = [...(edge.flows ?? []), intent.id];
    }
    const title = {
      key: `v2.home.process.intentFlows.${intent.id}`,
      fallback: titles[intent.id] ?? intent.id,
    };
    flows.push({
      id: intent.id,
      letter: String(flows.length + 1),
      color: FLOW_COLORS[flows.length % FLOW_COLORS.length],
      title,
      description: title,
      nodes: [...lit],
    });
  }
  return flows;
}
