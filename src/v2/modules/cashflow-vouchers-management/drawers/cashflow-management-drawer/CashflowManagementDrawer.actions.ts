import type { DrawerAction } from "@/v2/shared/components/organisms/v2-standard-drawer";
import type { CashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import type { CashflowDrawerTab } from "./CashflowManagementDrawer.nav.hook";
import type { CashflowDrawerNetoffState } from "./CashflowManagementDrawer.netoff.hook";

export interface CashflowDrawerActionsInput {
  /** `t` toàn cục của V2. */
  t: (key: string) => string;
  tab: CashflowDrawerTab;
  labels: CashflowDrawerLabels;
  netoff: CashflowDrawerNetoffState;
  partnerId: string | null;
  canUpdate: boolean;
  /** Header mobile không có nút sửa nên đưa xuống footer. */
  mobileEdit?: () => void;
  onCancel: () => void;
}

/** Nút ở footer drawer theo tab đang mở; nút của từng dòng vẫn nằm tại dòng. */
export function buildCashflowDrawerActions({
  t,
  tab,
  labels,
  netoff,
  partnerId,
  canUpdate,
  mobileEdit,
  onCancel,
}: CashflowDrawerActionsInput): DrawerAction[] {
  if (tab === "detail") {
    if (labels.editing) {
      return [
        {
          label: t("v2.cashflowManagement.form.cancel"),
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
    return mobileEdit
      ? [
          {
            label: t("v2.cashflowManagement.drawer.edit"),
            primary: true,
            onClick: mobileEdit,
          },
        ]
      : [];
  }
  if (tab !== "netoff" || !canUpdate) return [];
  const actions: DrawerAction[] = [];
  if (!partnerId && netoff.partnerPick.value) {
    actions.push({
      label: t("v2.cashflowManagement.netoff.savePartner"),
      variant: "outline",
      loading: netoff.savingPartner,
      onClick: () => void netoff.savePartner(),
    });
  }
  if (netoff.open && netoff.draft.lines.length) {
    actions.push({
      label: t("v2.netoff.submit"),
      primary: true,
      disabled: netoff.busy || !netoff.draft.summary.valid,
      onClick: () => netoff.draft.setConfirming(true),
    });
  }
  return actions;
}
