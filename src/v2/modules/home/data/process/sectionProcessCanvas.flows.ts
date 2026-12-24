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

type EdgeMap = Map<string, WorkflowCanvasEdge>;
const link = (edges: EdgeMap, source: string, target: string) =>
  edges.set(`${source}__${target}`, {
    id: `${source}__${target}`,
    source,
    target,
  });

/** Nguồn → thẻ ở bước đầu: chỉ nối khi HOME_EDGES có mũi tên từ phân hệ nguồn tới trang đó. */
function linkSources(
  edges: EdgeMap,
  sources: ProcessSource[],
  firstStep: { id: string }[],
  cards: Cards,
) {
  for (const source of sources) {
    for (const draft of firstStep) {
      const card = cards.get(draft.id);
      const backed =
        card &&
        HOME_EDGES.some(
          (e) => laneOfCard(e.source) === source.id && e.target === defId(card),
        );
      if (backed) link(edges, sourceNodeId(source.id), draft.id);
    }
  }
}

/** Mũi tên của sơ đồ quy trình: nguồn vào bước đầu, rồi bước trước sang bước sau. */
export function buildProcessEdges(
  sources: ProcessSource[],
  stepCells: { id: string }[][],
  cards: Cards,
): WorkflowCanvasEdge[] {
  const edges: EdgeMap = new Map();
  linkSources(edges, sources, stepCells[0] ?? [], cards);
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
      for (const source of from) link(edges, source.id, draft.id);
    }
  }
  return [...edges.values()];
}

export interface CellEdges {
  edges: WorkflowCanvasEdge[];
  /** Id mũi tên gom → các thẻ trong ô đích mà mũi tên đó đại diện. */
  covers: Map<string, string[]>;
}

/**
 * Mũi tên cho sơ đồ chia phòng ban: mỗi cặp ô (phòng ban ở bước trước, phòng ban ở bước sau)
 * chỉ một mũi tên, từ thẻ cuối ô nguồn tới thẻ đầu ô đích, thay vì nối từng thẻ với từng thẻ.
 * Chọn ô nguồn như `buildProcessEdges`: thẻ cùng trang nối một-một; không thì ô cùng phòng ban
 * của bước trước; bước trước không có phòng ban đó thì mọi ô.
 */
export function buildCellEdges(
  sources: ProcessSource[],
  stepCells: { id: string }[][],
  cards: Cards,
  departments: string[],
): CellEdges {
  const edges: EdgeMap = new Map();
  const covers = new Map<string, string[]>();
  linkSources(edges, sources, stepCells[0] ?? [], cards);
  const cellOf = (id: string) =>
    Math.max(0, departments.indexOf(cards.get(id)?.department ?? ""));
  const byCell = (step: { id: string }[]) => {
    const cells = new Map<number, string[]>();
    for (const { id } of step)
      cells.set(cellOf(id), [...(cells.get(cellOf(id)) ?? []), id]);
    return cells;
  };
  for (let i = 1; i < stepCells.length; i += 1) {
    const previous = byCell(stepCells[i - 1]);
    for (const [cell, ids] of byCell(stepCells[i])) {
      const grouped: string[] = [];
      for (const id of ids) {
        const page = cards.get(id)?.target.id;
        const same = stepCells[i - 1].filter(
          (p) => page && cards.get(p.id)?.target.id === page,
        );
        if (same.length) for (const p of same) link(edges, p.id, id);
        else grouped.push(id);
      }
      if (grouped.length === 0) continue;
      const peer = previous.get(cell);
      const from = peer ? [peer] : [...previous.values()];
      for (const sourceIds of from) {
        const source = sourceIds[sourceIds.length - 1];
        link(edges, source, grouped[0]);
        covers.set(`${source}__${grouped[0]}`, grouped);
      }
    }
  }
  return { edges: [...edges.values()], covers };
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
  /** Mũi tên gom (`buildCellEdges`): sáng khi bất kỳ thẻ nào nó đại diện thuộc luồng. */
  covers: Map<string, string[]> = new Map(),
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
      const targets = covers.get(edge.id) ?? [edge.target];
      if (targets.some((id) => lit.has(id)))
        edge.flows = [...(edge.flows ?? []), intent.id];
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
