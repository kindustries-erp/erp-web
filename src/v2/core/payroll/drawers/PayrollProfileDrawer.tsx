import * as React from "react";
import { ReceiptText } from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2StandardDrawer,
  type DrawerAction,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { payrollApi } from "../api/payrollApi";
import { usePayrollAction } from "../api/payrollQueries";
import {
  AllowanceEditor,
  CostSplitEditor,
  ProfileHistory,
  ProfileTermsFields,
  ProfileView,
} from "../components/organisms/profile-form";
import { profileErrors, toProfileForm } from "../domain/payroll.rules";
import type {
  PayrollBranch,
  PayrollProfile,
  PayrollProfileInput,
  PayrollProfileRow,
} from "../domain/payroll.types";
import { usePayrollText } from "../hooks/usePayrollText";

export interface PayrollProfileDrawerProps {
  row: PayrollProfileRow;
  period: string;
  branchId: string;
  branches: PayrollBranch[];
  canUpdate: boolean;
  onClose: () => void;
}

/** Hồ sơ lương một người: sửa từ một tháng trở đi, xem và xóa các lần đổi trước. */
export function PayrollProfileDrawer({
  row,
  period,
  branchId,
  branches,
  canUpdate,
  onClose,
}: PayrollProfileDrawerProps) {
  const p = usePayrollText();
  const { t } = useV2Translation();
  const [form, setForm] = React.useState(() =>
    toProfileForm(row, branchId, period),
  );
  const [dirty, setDirty] = React.useState(false);
  const [showErrors, setShowErrors] = React.useState(false);
  const [removing, setRemoving] = React.useState<PayrollProfile | null>(null);
  const errors = profileErrors(form);
  const shown = showErrors ? errors : [];
  const change = (patch: Partial<PayrollProfileInput>) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, ...patch }));
  };
  const save = usePayrollAction(payrollApi.saveProfile, "profile", onClose);
  const remove = usePayrollAction(
    (target: PayrollProfile) => payrollApi.removeProfile(target.id),
    "profileRemoved",
    onClose,
  );
  const submit = () => {
    setShowErrors(true);
    if (!errors.length) save.mutate(form);
  };
  const actions: DrawerAction[] = [
    {
      label: t("v2.common.close", "Đóng"),
      variant: "outline",
      onClick: onClose,
    },
    ...(canUpdate
      ? [
          {
            label: t("v2.common.save", "Lưu"),
            primary: true,
            disabled: save.isPending,
            loading: save.isPending,
            onClick: submit,
          },
        ]
      : []),
  ];
  const month = removing ? monthLabel(removing.effectiveFrom) : "";

  return (
    <>
      <V2StandardDrawer
        id="payroll-profile"
        open
        mode={canUpdate ? "edit" : "view"}
        confirmOnClose={dirty}
        onClose={onClose}
        icon={<ReceiptText className="h-4 w-4" />}
        title={row.fullName}
        subtitle={`${row.employeeCode} · ${p("profile.title")}`}
        layout="1-column"
        size="md"
        actions={actions}
      >
        {canUpdate ? (
          <>
            {" "}
            <DrawerSection title={p("profile.terms")}>
              <ProfileTermsFields
                form={form}
                branches={branches}
                errors={shown}
                onChange={change}
              />
            </DrawerSection>
            <DrawerSection title={p("profile.allowances")}>
              <AllowanceEditor
                rows={form.allowances}
                error={shown.includes("allowances")}
                onChange={(allowances) => change({ allowances })}
              />
            </DrawerSection>
            <DrawerSection title={p("profile.splits")}>
              <CostSplitEditor
                rows={form.costSplits}
                branches={branches}
                error={shown.includes("costSplits")}
                onChange={(costSplits) => change({ costSplits })}
              />
            </DrawerSection>
          </>
        ) : (
          <ProfileView profile={row.profile} branches={branches} />
        )}
        <DrawerSection title={p("profile.history")}>
          <ProfileHistory
            employeeId={row.employeeId}
            canDelete={canUpdate}
            onDelete={setRemoving}
          />
        </DrawerSection>
      </V2StandardDrawer>
      <V2ConfirmModal
        open={Boolean(removing)}
        variant="danger"
        title={p("profile.removeTitle", { month })}
        message={p("profile.removeMessage")}
        confirmLabel={t("v2.common.delete", "Xóa")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={remove.isPending}
        onConfirm={() => {
          if (removing) remove.mutate(removing);
        }}
        onCancel={() => setRemoving(null)}
      />
    </>
  );
}
