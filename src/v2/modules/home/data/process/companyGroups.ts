import type {
  WorkflowCanvasEdge,
  WorkflowCanvasTone,
} from "@/v2/core/workflow";
import type {
  HomeLockReason,
  HomeMenuItem,
  HomeMenuSection,
  HomeViewer,
} from "../../home.type";
import { HOME_EDGES } from "../homeFlows.data";
import { HOME_LANES } from "../homeLayout.data";
import {
  buildMenuIndex,
  flattenMenu,
  resolveCardTarget,
} from "../resolveHomeCards";
import { findSectionProcessBySection } from "./sectionProcesses.data";

export const COMPANY_NODE_ID = "company";
export const COMPANY_REPORTS_ID = "reports";
export const ACCOUNTING_ID = "sec-accounting";
export const SETTINGS_ID = "sec-settings";
/** Nhóm không thuộc dòng chảy nghiệp vụ: trang chủ, việc cá nhân, quản trị. */
const OUTSIDE_FLOW = new Set(["sec-dashboard", "sec-personal", "sec-admin"]);
/** Trang đại diện cho cột Báo cáo. */
const REPORT_PAGE_ID = "financial-statements-finance";

export const COMPANY_COLUMNS = [
  "start",
  "operate",
  "downstream",
  "accounting",
  "reports",
] as const;
export type CompanyColumnId = (typeof COMPANY_COLUMNS)[number];

/** Một phân hệ trên sơ đồ công ty, đã tính theo quyền của người xem. */
export interface CompanyGroup {
  id: string;
  section: HomeMenuSection;
  column: CompanyColumnId;
  /** Trang đầu tiên người xem mở được; không có thì thẻ bị khóa. */
  firstPage?: HomeMenuItem;
  /** Phân hệ có trang quy trình riêng (tầng 2). */
  processGroup?: string;
}

const LANE_OF_CARD = new Map(
  HOME_LANES.flatMap((lane) =>
    lane.cards.flatMap((card) =>
      [card.id, card.v2Id]
        .filter((id): id is string => Boolean(id))
        .map((id) => [id, lane.id] as const),
    ),
  ),
);
const TONE_OF_LANE = new Map(HOME_LANES.map((lane) => [lane.id, lane.tone]));

/**
 * Liên kết giữa hai phân hệ, suy ra từ `HOME_EDGES`: có ít nhất một mũi tên nối trang của
 * phân hệ này sang trang của phân hệ kia. Không tự thêm liên kết nào ngoài dữ liệu đó.
 */
export function deriveGroupLinks(): WorkflowCanvasEdge[] {
  const links = new Map<string, WorkflowCanvasEdge>();
  for (const edge of HOME_EDGES) {
    const source = LANE_OF_CARD.get(edge.source);
    const target = LANE_OF_CARD.get(edge.target);
    if (!source || !target || source === target) continue;
    const id = `${source}__${target}`;
    const flows = new Set([
      ...(links.get(id)?.flows ?? []),
      ...(edge.flows ?? []),
    ]);
    links.set(id, { id, source, target, flows: [...flows] });
  }
  return [...links.values()];
}

export const companyTone = (id: string): WorkflowCanvasTone =>
  TONE_OF_LANE.get(id) ?? "slate";

export interface CompanyGroupsView {
  groups: CompanyGroup[];
  /** Liên kết giữa các phân hệ đang có mặt. */
  links: WorkflowCanvasEdge[];
  reportTarget?: { target: HomeMenuItem; lock?: HomeLockReason };
}

/** Các phân hệ người xem thấy trên sơ đồ công ty, kèm cột và liên kết giữa chúng. */
export function resolveCompanyGroups(
  sections: HomeMenuSection[],
  viewer: HomeViewer,
): CompanyGroupsView {
  const menu = buildMenuIndex(sections);
  const firstPageOf = (section: HomeMenuSection) =>
    flattenMenu(section.items).find(
      (item) => !resolveCardTarget(menu, { id: item.id }, viewer)?.lock,
    );

  const links = deriveGroupLinks();
  const candidates = sections.filter(
    (sec) => sec.labelKey && !OUTSIDE_FLOW.has(sec.id),
  );
  const present = candidates
    .map((section) => ({ section, firstPage: firstPageOf(section) }))
    // Kế toán luôn có mặt (khóa nếu không có quyền); nhóm khác không mở được trang nào thì bỏ.
    .filter((g) => g.firstPage || g.section.id === ACCOUNTING_ID);
  const ids = new Set(present.map((g) => g.section.id));
  const edges = links.filter((l) => ids.has(l.source) && ids.has(l.target));

  const isOperating = (id: string) =>
    id !== ACCOUNTING_ID && id !== SETTINGS_ID;
  /** Phân hệ nhận chứng từ từ phân hệ vận hành khác (hiện là Kho) lùi sang cột sau. */
  const downstream = new Set(
    edges
      .filter((e) => isOperating(e.source) && isOperating(e.target))
      .map((e) => e.target),
  );
  const columnOf = (id: string): CompanyColumnId => {
    if (id === ACCOUNTING_ID) return "accounting";
    if (id === SETTINGS_ID) return "start";
    return downstream.has(id) ? "downstream" : "operate";
  };

  const groups: CompanyGroup[] = present.map(({ section, firstPage }) => ({
    id: section.id,
    section,
    column: columnOf(section.id),
    firstPage,
    processGroup: findSectionProcessBySection(section.id)?.group,
  }));

  return {
    groups,
    links: edges,
    reportTarget: resolveCardTarget(menu, { id: REPORT_PAGE_ID }, viewer),
  };
}
