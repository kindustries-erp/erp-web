import type { WorkflowCanvasDefinition } from "@/v2/core/workflow";
import type {
  SectionProcessCard,
  SectionProcessView,
} from "./buildSectionProcess";
import { companyTone, type CompanyGroupsView } from "./companyGroups";
import { findOrgUnitBySection } from "./orgStructure.data";
import {
  buildCellEdges,
  buildIntentFlows,
  buildProcessEdges,
  sourceNodeId,
  type ProcessSource,
} from "./sectionProcessCanvas.flows";
import {
  cardTitle,
  layoutProcessCanvas,
  PROCESS_CARD_HEIGHT,
  PROCESS_DEPARTMENT_COLUMN_WIDTH,
  PROCESS_FIT_MIN_ZOOM,
  PROCESS_HEADER_WIDTH,
  PROCESS_STEP_HEADER_WIDTH,
  processText,
  SOURCES_COLUMN,
  spreadAcross,
  type ProcessLaneDraft,
  type ProcessNodeDraft,
} from "./sectionProcessCanvas.layout";

export { sourceNodeId, type ProcessSource } from "./sectionProcessCanvas.flows";

export interface SectionProcessCanvas {
  canvas: WorkflowCanvasDefinition;
  /** Id thẻ → thẻ trang (mở trang, hướng dẫn). */
  cards: Map<string, SectionProcessCard>;
  /** Id thẻ nguồn → phân hệ nguồn. */
  sources: Map<string, ProcessSource>;
  /** Id thẻ của các bước chưa có chức năng. */
  missing: string[];
}

export const stepNodeId = (stepId: string, cardKey: string) =>
  `${stepId}/${cardKey}`;
const MISSING_KEY = "missing";

/** Các phân hệ có liên kết thật (theo `HOME_EDGES`) đi vào phân hệ `sectionId`. */
export const resolveProcessSources = (
  sectionId: string,
  company: CompanyGroupsView,
): ProcessSource[] =>
  company.groups
    .filter((group) =>
      company.links.some(
        (link) => link.source === group.id && link.target === sectionId,
      ),
    )
    .map(({ id, section, firstPage }) => ({ id, section, firstPage }));

/**
 * Sơ đồ quy trình của một phân hệ. Không chia phòng ban: cột Nguồn rồi các bước từ trái sang
 * phải; hàng Quy trình, Thiết lập, Bản cũ. Có phòng ban: cột là phòng ban, hàng là bước từ trên xuống. Một trang có thể nằm ở nhiều bước nên id thẻ là `<bước>/<trang[:tab]>`.
 * Mỗi câu "Tôi muốn…" có trang đích là một luồng: chọn câu thì thẻ đích và mũi tên dẫn tới sáng lên.
 */
export function buildSectionProcessCanvas(
  view: SectionProcessView,
  sources: ProcessSource[],
  intentTitles: Record<string, string> = {},
): SectionProcessCanvas {
  const group = view.group;
  const tone = companyTone(view.section?.id ?? "");
  const cards = new Map<string, SectionProcessCard>();
  const missing: string[] = [];
  const stepIds = view.steps.map((step) => step.id);

  const stepCells = view.steps.map((step, index): ProcessNodeDraft[] => {
    if (step.status === "missing" || step.cards.length === 0) {
      const id = stepNodeId(step.id, MISSING_KEY);
      missing.push(id);
      return [
        {
          id,
          kind: "state",
          tone: "slate",
          step: index + 1,
          title: processText("status.missing", "Chưa hỗ trợ"),
        },
      ];
    }
    return step.cards.map((card) => {
      const id = stepNodeId(step.id, card.key);
      cards.set(id, card);
      return {
        id,
        kind: "module",
        tone,
        step: index + 1,
        title: cardTitle(card),
      };
    });
  });
  const extra = (prefix: string, list: SectionProcessCard[]) =>
    list.map((card): ProcessNodeDraft => {
      const id = `${prefix}/${card.key}`;
      cards.set(id, card);
      return { id, kind: "module", tone: "slate", title: cardTitle(card) };
    });
  // Nguồn tách hai nhóm: phòng ban công ty trước, đơn vị con (kèm chi nhánh) sau.
  const unitOf = (source: ProcessSource) => findOrgUnitBySection(source.id);
  const ordered = [
    ...sources.filter((source) => !unitOf(source)),
    ...sources.filter((source) => unitOf(source)),
  ];
  const sourceDrafts = ordered.map((source): ProcessNodeDraft => {
    const unit = unitOf(source);
    return {
      id: sourceNodeId(source.id),
      kind: "module",
      tone: companyTone(source.id),
      // Đơn vị con ghi luôn chi nhánh trong tên ("Garage · CN Phổ Quang"); phòng ban ghi "Công ty".
      title: unit
        ? {
            key: `v2.home.company.org.units.${unit.id}.lane`,
            fallback: source.section.fallback ?? source.id,
          }
        : {
            key: source.section.labelKey ?? source.id,
            fallback: source.section.fallback ?? source.id,
          },
      group: unit
        ? undefined
        : {
            key: "v2.home.company.org.regions.company",
            fallback: "Công ty",
          },
    };
  });

  // Phân hệ không nhận chứng từ từ nơi khác (đơn vị con) thì bỏ hẳn phần Nguồn.
  const hasSources = sourceDrafts.length > 0;
  const stepTitle = (id: string) =>
    processText(`${group}.steps.${id}.title`, id);
  const sourcesTitle = processText("sourcesTitle", "Nguồn chứng từ");
  const extraLanes = (columnCount: number): ProcessLaneDraft[] => [
    {
      id: "setup",
      title: processText("setupTitle", "Thiết lập"),
      tone: "slate",
      cells: spreadAcross(extra("setup", view.setup), columnCount),
    },
    {
      id: "legacy",
      title: processText("legacyTitle", "Bản cũ"),
      tone: "slate",
      cells: spreadAcross(extra("legacy", view.legacy), columnCount),
    },
  ];
  // Có phòng ban: cột là phòng ban, hàng là bước (như sơ đồ toàn công ty), chứng từ đi từ trên
  // xuống. Thẻ không ghi phòng ban vào cột đầu.
  const departments = view.departments;
  const byDepartment = departments.length > 0;
  const columnOf = (draft: ProcessNodeDraft) =>
    Math.max(0, departments.indexOf(cards.get(draft.id)?.department ?? ""));
  const layout = byDepartment
    ? layoutProcessCanvas(
        departments.map((dept) => ({
          id: `dept/${dept}`,
          title: {
            key: `v2.home.company.org.departments.${dept}`,
            fallback: dept,
          },
        })),
        [
          {
            id: SOURCES_COLUMN,
            title: sourcesTitle,
            tone: "slate",
            cells: spreadAcross(sourceDrafts, departments.length),
          },
          ...stepIds.map(
            (id, index): ProcessLaneDraft => ({
              id: `step/${id}`,
              title: stepTitle(id),
              tone,
              cells: departments.map((_, column) =>
                stepCells[index].filter((draft) => columnOf(draft) === column),
              ),
            }),
          ),
          ...extraLanes(departments.length),
        ],
        PROCESS_STEP_HEADER_WIDTH,
        PROCESS_DEPARTMENT_COLUMN_WIDTH,
      )
    : layoutProcessCanvas(
        [
          ...(hasSources ? [{ id: SOURCES_COLUMN, title: sourcesTitle }] : []),
          ...stepIds.map((id) => ({ id, title: stepTitle(id) })),
        ],
        [
          {
            id: "process",
            title: processText("stepsTitle", "Các bước"),
            tone,
            cells: [...(hasSources ? [sourceDrafts] : []), ...stepCells],
          },
          ...extraLanes(stepIds.length + (hasSources ? 1 : 0)),
        ],
      );
  const headerWidth = byDepartment
    ? PROCESS_STEP_HEADER_WIDTH
    : PROCESS_HEADER_WIDTH;

  const { edges, covers } = byDepartment
    ? buildCellEdges(sources, stepCells, cards, departments)
    : {
        edges: buildProcessEdges(sources, stepCells, cards),
        covers: undefined,
      };
  const flows = buildIntentFlows(
    view.intents,
    cards,
    sources,
    edges,
    intentTitles,
    covers,
  );

  return {
    cards,
    missing,
    sources: new Map(sources.map((s) => [sourceNodeId(s.id), s])),
    canvas: {
      id: `erp-process-${group}`,
      title: processText("canvasTitle", "Quy trình"),
      description: processText("canvasDesc", ""),
      cardMinHeight: PROCESS_CARD_HEIGHT,
      fitMinZoom: PROCESS_FIT_MIN_ZOOM,
      fitWhole: true,
      corner: {
        x: 0,
        y: 0,
        width: headerWidth,
        height: 48,
        title: byDepartment
          ? processText("cornerByDepartment", "Bước / Phòng ban")
          : processText("corner", "Hàng / Bước"),
      },
      flows,
      ...layout,
      edges,
    },
  };
}
