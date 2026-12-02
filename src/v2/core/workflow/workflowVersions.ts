import type { GuideContent, GuideSource } from "./guide/guideTypes";
import type {
  WorkflowCanvasDefinition,
  WorkflowCanvasEdge,
  WorkflowCanvasLane,
  WorkflowCanvasNode,
  WorkflowCanvasText,
} from "./workflowTypes";

/**
 * Một phiên bản của bộ sơ đồ: dữ liệu và tài liệu hướng dẫn đúng như lúc phát hành.
 * Bản cũ giữ nguyên để người dùng xem lại quy tắc đã áp dụng trước đây.
 */
export interface WorkflowVersion {
  id: string;
  /** Ngày áp dụng, dạng YYYY-MM-DD. */
  releasedOn: string;
  label: WorkflowCanvasText;
  /** Tóm tắt thay đổi so với bản trước; hiện ở dòng phụ của ô chọn. */
  summary: WorkflowCanvasText;
  canvases: Record<string, WorkflowCanvasDefinition>;
  guide?: GuideSource;
}

/** Danh sách phiên bản, mới nhất trước: phần tử đầu là bản hiện hành. */
export type WorkflowVersionList = readonly WorkflowVersion[];

/** Phần bổ sung của một bản mới so với bản trước. */
export interface WorkflowCanvasPatch {
  /** Thẻ, mũi tên thêm mới (id không được trùng bản trước). */
  addNodes?: WorkflowCanvasNode[];
  addEdges?: WorkflowCanvasEdge[];
  /** Thay thẻ, hàng có sẵn theo id. */
  replaceNodes?: WorkflowCanvasNode[];
  replaceLanes?: WorkflowCanvasLane[];
}

function assertUnique(kind: string, base: string[], added: string[]) {
  const existing = new Set(base);
  added.forEach((id) => {
    if (existing.has(id)) throw new Error(`${kind} "${id}" đã có ở bản trước`);
  });
}

function replaceById<T extends { id: string }>(
  kind: string,
  items: T[],
  replacements: T[] = [],
): T[] {
  const byId = new Map(replacements.map((item) => [item.id, item]));
  const ids = new Set(items.map((item) => item.id));
  byId.forEach((_, id) => {
    if (!ids.has(id)) throw new Error(`${kind} "${id}" không có ở bản trước`);
  });
  return items.map((item) => byId.get(item.id) ?? item);
}

/** Dựng sơ đồ của bản mới từ bản trước; bản trước không bị đổi. */
export function extendWorkflowCanvas(
  base: WorkflowCanvasDefinition,
  patch: WorkflowCanvasPatch,
): WorkflowCanvasDefinition {
  const addNodes = patch.addNodes ?? [];
  const addEdges = patch.addEdges ?? [];
  assertUnique(
    "Thẻ",
    base.nodes.map((node) => node.id),
    addNodes.map((node) => node.id),
  );
  assertUnique(
    "Mũi tên",
    base.edges.map((edge) => edge.id),
    addEdges.map((edge) => edge.id),
  );
  return {
    ...base,
    lanes: replaceById("Hàng", base.lanes, patch.replaceLanes),
    nodes: [...replaceById("Thẻ", base.nodes, patch.replaceNodes), ...addNodes],
    edges: [...base.edges, ...addEdges],
  };
}

type GuideSectionDef = GuideContent["sections"][number];

/** Phần bổ sung tài liệu: chèn mục sau một mục có sẵn, thay mục theo id. */
export interface WorkflowGuidePatch {
  insertAfter?: { sectionId: string; sections: GuideSectionDef[] }[];
  replaceSections?: GuideSectionDef[];
}

/** Dựng tài liệu của bản mới từ bản trước; bản trước không bị đổi. */
export function extendGuideContent(
  base: GuideContent,
  patch: WorkflowGuidePatch,
): GuideContent {
  let sections = replaceById("Mục", base.sections, patch.replaceSections);
  (patch.insertAfter ?? []).forEach(({ sectionId, sections: added }) => {
    const index = sections.findIndex((section) => section.id === sectionId);
    if (index < 0) throw new Error(`Mục "${sectionId}" không có ở bản trước`);
    assertUnique(
      "Mục",
      sections.map((section) => section.id),
      added.map((section) => section.id),
    );
    sections = [
      ...sections.slice(0, index + 1),
      ...added,
      ...sections.slice(index + 1),
    ];
  });
  return { ...base, sections };
}

/** YYYY-MM-DD → dd/mm/yyyy (để nguyên nếu sai dạng). */
export function formatVersionDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : iso;
}

/** Bản theo id; id lạ hoặc trống thì trả bản hiện hành. */
export function resolveWorkflowVersion(
  versions: WorkflowVersionList,
  id: string | null | undefined,
): WorkflowVersion {
  if (versions.length === 0) throw new Error("Danh sách phiên bản rỗng");
  return versions.find((version) => version.id === id) ?? versions[0];
}
