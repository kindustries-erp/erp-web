import { useMemo } from "react";
import type {
  WorkflowCardActions,
  WorkflowHeaderAction,
  WorkflowHeaderActions,
} from "@/v2/core/workflow";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { buildCompanyFlow } from "../data/process/companyFlow";
import { cardHref } from "../data/process/sectionProcessView";
import type { CompanyFlowPageProps } from "./CompanyFlowPage.type";

export interface CompanyFlowRow {
  id: string;
  label: string;
}

/** Một hàng của sơ đồ (phòng ban, đơn vị con hoặc cột kế toán) trên bản điện thoại. */
export interface CompanyFlowGroup {
  id: string;
  title: string;
  rows: CompanyFlowRow[];
  /** Có thì bấm tên nhóm mở quy trình chi tiết (hoặc trang) của nhóm. */
  action?: WorkflowHeaderAction;
}

/** Sơ đồ toàn công ty theo người xem: thẻ, mũi tên và hành động bấm của từng thẻ. */
export function useCompanyFlowPage({
  sections,
  isAdmin,
  isImpersonating,
  onNavigate,
  onOpenProcess,
}: CompanyFlowPageProps) {
  const { t } = useV2Translation();
  const can = useV2PermissionChecker();

  const view = useMemo(
    () => buildCompanyFlow(sections, { isAdmin, isImpersonating, can }),
    [sections, isAdmin, isImpersonating, can],
  );

  // Tên cột, tên hàng bấm được: mở quy trình chi tiết của phòng ban hoặc đơn vị. Nhóm người
  // xem không mở được trang nào thì tên là chữ thường.
  const headers = useMemo(() => {
    const byLane = new Map<string, WorkflowHeaderAction>();
    const byHeader: WorkflowHeaderActions = {};
    for (const lane of view.lanes) {
      const open = lane.cards.some((c) => c.target && !c.lock && !c.planned);
      if (!open) continue;
      const title = t(lane.title.key, lane.title.fallback);
      const { processGroup, page } = lane;
      const action: WorkflowHeaderAction | undefined = processGroup
        ? {
            href: `/workflow?group=${processGroup}`,
            onActivate: () => onOpenProcess(processGroup),
            label: t("v2.home.company.openProcess", { title }),
          }
        : page && {
            href: page.href,
            onActivate: () => onNavigate(page.id),
            label: t("v2.home.openLabel", {
              title: t(page.labelKey, page.fallback),
            }),
          };
      if (!action) continue;
      byLane.set(lane.id, action);
      byHeader[lane.headerId] = action;
    }
    return { byLane, byHeader };
  }, [view, t, onNavigate, onOpenProcess]);

  const groups = useMemo<CompanyFlowGroup[]>(
    () =>
      view.lanes.map((lane) => ({
        id: lane.id,
        title: t(lane.title.key, lane.title.fallback),
        action: headers.byLane.get(lane.id),
        rows: lane.cards.map((card) => ({
          id: card.nodeId,
          label: t(card.title.key, card.title.fallback),
        })),
      })),
    [view, t, headers],
  );

  const actions = useMemo<WorkflowCardActions>(() => {
    const locked = {
      locked: true,
      lockedReason: t("v2.home.locked.permission"),
    };
    const planned = {
      locked: true,
      lockedReason: t("v2.home.company.org.notes.planned"),
    };
    const entries = view.lanes.flatMap((lane) =>
      lane.cards.map((card) => {
        const page = card.target;
        if (card.planned) return [card.nodeId, planned] as const;
        if (!page || card.lock) return [card.nodeId, locked] as const;
        const title = t(card.title.key, card.title.fallback);
        const processGroup = card.processGroup;
        return [
          card.nodeId,
          processGroup
            ? {
                icon: page.icon,
                href: `/workflow?group=${processGroup}`,
                onActivate: () => onOpenProcess(processGroup),
                openLabel: t("v2.home.company.openProcess", { title }),
              }
            : {
                icon: page.icon,
                href: cardHref({
                  target: page,
                  tab: card.tab,
                  query: card.query,
                }),
                onActivate: () =>
                  card.query
                    ? onNavigate(page.id, card.tab, card.query)
                    : card.tab
                      ? onNavigate(page.id, card.tab)
                      : onNavigate(page.id),
                openLabel: t("v2.home.openLabel", { title }),
              },
        ] as const;
      }),
    );
    return Object.fromEntries(entries);
  }, [view, t, onNavigate, onOpenProcess]);

  return {
    canvas: view.canvas,
    groups,
    actions,
    headerActions: headers.byHeader,
    hasAccess: view.hasAccess,
  };
}
