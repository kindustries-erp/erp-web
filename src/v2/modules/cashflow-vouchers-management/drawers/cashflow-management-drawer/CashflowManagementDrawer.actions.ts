import type { DrawerAction } from "@/v2/shared/components/organisms/v2-standard-drawer";
import type { CashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import type { CashflowDrawerNav } from "./CashflowManagementDrawer.nav.hook";
import type { CashflowDrawerNetoffState } from "./CashflowManagementDrawer.netoff.hook";

export interface CashflowDrawerActionsInput {
  /** `t` toàn cục của V2. */
  t: (key: string) => string;
  nav: Pick<CashflowDrawerNav, "main" | "sub">;
  labels: CashflowDrawerLabels;
  netoff: CashflowDrawerNetoffState;
  canUpdate: boolean;
  /** Header mobile không có nút sửa nên đưa xuống footer. */
  mobileEdit?: () => void;
  onCancel: () => void;
}

/** Nút ở footer drawer theo tab đang mở; nút của từng dòng vẫn nằm tại dòng. */
export function buildCashflowDrawerActions({
  t,
  nav,
  labels,
  netoff,
  canUpdate,
  mobileEdit,
  onCancel,
}: CashflowDrawerActionsInput): DrawerAction[] {
  if (nav.main !== "detail") return [];
  if (labels.editing) {
    return [
      {
        label: t("v2.cashflowManagement.form.close"),
        variant: "outline",
        disabled: labels.saving,
        onClick: onCancel,
      },
      {
        label: t("v2.cashflowManagement.form.save"),
        primary: true,
        disabled: !labels.dirty,
        loading: labels.saving,
        onClick: () => void labels.save(),
      },
    ];
  }
  const canSubmit =
    nav.sub === "netoff" &&
    canUpdate &&
    netoff.open &&
    netoff.draft.lines.length > 0;
  return [
    ...(mobileEdit
      ? [
          {
            label: t("v2.cashflowManagement.drawer.edit"),
            variant: canSubmit ? ("outline" as const) : undefined,
            primary: !canSubmit,
            onClick: mobileEdit,
          },
        ]
      : []),
    ...(canSubmit
      ? [
          {
            label: t("v2.netoff.submit"),
            primary: true,
            disabled: netoff.busy || !netoff.draft.summary.valid,
            onClick: () => netoff.draft.setConfirming(true),
          },
        ]
      : []),
  ];
}
