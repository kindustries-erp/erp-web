import { useMemo } from "react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2TopNavLabel } from "@/v2/shared/types/v2-nav.type";
import {
  buildCompanyFlow,
  COMPANY_REPORTS_ID,
} from "../data/process/companyFlow";
import type { CompanyFlowPageProps } from "./CompanyFlowPage.type";

export interface CompanyFlowRow {
  id: string;
  label: string;
}

/** Sơ đồ toàn công ty theo người xem: thẻ, mũi tên và hành động bấm của từng phân hệ. */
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

  const rows = useMemo<CompanyFlowRow[]>(
    () => [
      ...view.groups.map((group) => ({
        id: group.id,
        label: formatV2TopNavLabel(
          t(group.section.labelKey ?? "", group.section.fallback ?? group.id),
        ),
      })),
      ...(view.reportPage
        ? [
            {
              id: COMPANY_REPORTS_ID,
              label: t(view.reportPage.labelKey, view.reportPage.fallback),
            },
          ]
        : []),
    ],
    [view, t],
  );

  const actions = useMemo<WorkflowCardActions>(() => {
    const locked = {
      locked: true,
      lockedReason: t("v2.home.locked.permission"),
    };
    const labelOf = new Map(rows.map((row) => [row.id, row.label]));
    const entries = view.groups.map((group) => {
      const title = labelOf.get(group.id) ?? group.id;
      const page = group.firstPage;
      if (!page) return [group.id, locked] as const;
      const processGroup = group.processGroup;
      return [
        group.id,
        processGroup
          ? {
              icon: page.icon,
              href: `/workflow?group=${processGroup}`,
              onActivate: () => onOpenProcess(processGroup),
              openLabel: t("v2.home.company.openProcess", { title }),
            }
          : {
              icon: page.icon,
              href: page.href,
              onActivate: () => onNavigate(page.id),
              openLabel: t("v2.home.openLabel", { title }),
            },
      ] as const;
    });
    const report = view.reportPage;
    const hasReportNode = view.canvas.nodes.some(
      (node) => node.id === COMPANY_REPORTS_ID,
    );
    return Object.fromEntries([
      ...entries,
      ...(report
        ? [
            [
              COMPANY_REPORTS_ID,
              {
                icon: report.icon,
                href: report.href,
                onActivate: () => onNavigate(report.id),
                openLabel: t("v2.home.openLabel", {
                  title: labelOf.get(COMPANY_REPORTS_ID),
                }),
              },
            ] as const,
          ]
        : hasReportNode
          ? [[COMPANY_REPORTS_ID, locked] as const]
          : []),
    ]);
  }, [view, rows, t, onNavigate, onOpenProcess]);

  return {
    canvas: view.canvas,
    rows,
    actions,
    hasAccess: view.groups.some((group) => group.firstPage),
  };
}
