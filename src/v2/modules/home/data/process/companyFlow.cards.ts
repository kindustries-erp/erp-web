import type {
  WorkflowCanvasText,
  WorkflowCanvasTone,
} from "@/v2/core/workflow";
import type { HomeLockReason, HomeMenuItem, HomeViewer } from "../../home.type";
import { resolveCardTarget } from "../resolveHomeCards";
import type { CompanyEdgeNode } from "./companyFlow.edges";
import type { CompanyNodeDraft } from "./companyFlow.layout";
import { ORG_ACCOUNTING_SECTION, type OrgCardDef } from "./orgStructure.data";
import { findPageTab } from "./pageTabs.data";

export const COMPANY_ACCOUNTING_ID = ORG_ACCOUNTING_SECTION;
export const unitLedgerId = (unitId: string) => `unit/${unitId}`;
export const companyCardId = (laneId: string, key: string) =>
  `${laneId}/${key}`;
/** Thẻ của một tab: id thẻ trang kèm id tab trong `PAGE_TABS`. */
export const companyTabCardId = (cardId: string, tabId: string) =>
  `${cardId}:${tabId}`;

/** Một thẻ của sơ đồ công ty, đã chọn trang đích theo quyền của người xem. */
export interface CompanyFlowCard {
  nodeId: string;
  /** Id mục menu gốc của thẻ trang (khóa dùng trong `HOME_EDGES`). */
  defId?: string;
  title: WorkflowCanvasText;
  /** Tên trang chứa tab, ghi nhỏ trên thẻ của tab. */
  group?: WorkflowCanvasText;
  /** Trang mở khi bấm; không có hoặc bị khóa thì thẻ khóa. */
  target?: HomeMenuItem;
  lock?: HomeLockReason;
  /** Có thì bấm thẻ mở trang quy trình chi tiết (tầng 2) thay vì trang đích. */
  processGroup?: string;
  /** Tab mở sẵn của trang đích. */
  tab?: string;
  /** Id tab trong `PAGE_TABS` khi thẻ là một tab của trang. */
  tabId?: string;
  /** Luồng nghiệp vụ đi qua tab này. */
  flows?: string[];
  /** Tham số thêm trên URL trang đích (ví dụ `branch` của bản theo chi nhánh). */
  query?: Record<string, string>;
  /** Phân hệ chưa có bản theo đơn vị: thẻ khóa, lý do "Chưa tách theo đơn vị". */
  planned?: boolean;
}

export interface CompanyFlowLane {
  id: string;
  region: "company" | "units";
  title: WorkflowCanvasText;
  cards: CompanyFlowCard[];
  /** Id cột (phòng ban) hoặc id lane (đơn vị con) trên sơ đồ mang tên của nhóm này. */
  headerId: string;
  /** Bấm tên nhóm mở quy trình chi tiết này (`?group=`). */
  processGroup?: string;
  /** Không có quy trình chi tiết thì bấm tên nhóm mở thẳng trang này. */
  page?: HomeMenuItem;
}

export const companyText = (
  key: string,
  fallback: string,
): WorkflowCanvasText => ({ key: `v2.home.company.${key}`, fallback });
export const menuTitle = (item: HomeMenuItem): WorkflowCanvasText => ({
  key: item.labelKey,
  fallback: item.fallback,
});

export type PageCard = CompanyFlowCard & {
  defId: string;
  target: HomeMenuItem;
};

/**
 * Thẻ của một trang: một thẻ, hoặc mỗi tab một thẻ khi trang khai báo `tabs`. Trang bị khóa
 * thì giữ một thẻ khóa; tab người xem thiếu quyền thì bỏ.
 */
export function expandPageCards(
  menu: Map<string, HomeMenuItem>,
  viewer: HomeViewer,
  nodeId: string,
  def: OrgCardDef,
): PageCard[] {
  const resolved = resolveCardTarget(menu, def, viewer);
  if (!resolved) return [];
  const base: PageCard = {
    nodeId,
    defId: def.id,
    ...resolved,
    title: menuTitle(resolved.target),
  };
  const tabs = (def.tabs ?? []).flatMap((id) => {
    const tab = findPageTab(resolved.target.id, id);
    return tab && (!tab.permission || viewer.can(tab.permission)) ? [tab] : [];
  });
  if (resolved.lock || tabs.length === 0) return [base];
  return tabs.map((tab) => ({
    ...base,
    nodeId: companyTabCardId(nodeId, tab.id),
    title: companyText(`tabs.${tab.id}`, tab.fallback),
    group: base.title,
    tab: tab.tab,
    tabId: tab.id,
    flows: tab.flows,
  }));
}

export const toEdgeNodes = (cards: PageCard[]): CompanyEdgeNode[] =>
  cards.map((card) => ({ nodeId: card.nodeId, flows: card.flows }));

export const toNodeDraft = (
  card: CompanyFlowCard,
  tone: WorkflowCanvasTone,
  extra: Partial<CompanyNodeDraft> = {},
): CompanyNodeDraft => ({
  id: card.nodeId,
  kind: "module",
  tone,
  title: card.title,
  group: card.group,
  ...extra,
});

/** Khóa tra thẻ nguồn của một bước trình duyệt: id trang, kèm id tab nếu có. */
export const approvalKey = (cardId: string, tabId?: string) =>
  tabId ? `${cardId}:${tabId}` : cardId;
