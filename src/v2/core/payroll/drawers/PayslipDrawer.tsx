import * as React from "react";
import { Wallet } from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  V2StandardDrawer,
  type DrawerAction,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { payrollApi, type PayItemPatch } from "../api/payrollApi";
import { usePayrollAction } from "../api/payrollQueries";
import {
  PayItemsEditor,
  PayslipStatusSection,
  PayslipView,
  type PayItemDraft,
} from "../components/organisms/payslip-view";
import type { PayItemKind, PayrollLine } from "../domain/payroll.types";
import type { PayrollSlip } from "../domain/settlement.types";
import { usePayrollText } from "../hooks/usePayrollText";

const draftOf = (line: PayrollLine): PayItemDraft =>
  Object.fromEntries(
    line.items.map((i) => [i.kind, { amount: i.amount, note: i.note ?? "" }]),
  );

/** Chỉ gửi khoản có số tiền hoặc ghi chú khác với số đang lưu. */
const changesOf = (line: PayrollLine, draft: PayItemDraft): PayItemPatch[] => {
  const saved = draftOf(line);
  return (Object.keys(draft) as PayItemKind[]).flatMap((kind) => {
    const amount = draft[kind]?.amount ?? 0;
    const note = draft[kind]?.note.trim() ?? "";
    const before = saved[kind];
    const same =
      amount === (before?.amount ?? 0) &&
      (amount === 0 || note === (before?.note ?? ""));
    return same
      ? []
      : [{ employeeId: line.employeeId, kind, amount, note: note || null }];
  });
};

export interface PayslipDrawerProps {
  period: string;
  branchId: string;
  line: PayrollLine;
  slip?: PayrollSlip | null;
  editable: boolean;
  /** Gửi phiếu và ghi nhận ký giấy; làm được cả khi đã chốt lương. */
  canUpdate?: boolean;
  onClose: () => void;
}

/** Phiếu lương một người; tháng chưa chốt thì sửa được khoản phát sinh, lưu xong số tính lại ngay. */
export function PayslipDrawer({
  period,
  branchId,
  line,
  slip = null,
  editable,
  canUpdate = editable,
  onClose,
}: PayslipDrawerProps) {
  const p = usePayrollText();
  const { t } = useV2Translation();
  const [draft, setDraft] = React.useState<PayItemDraft>(() => draftOf(line));
  const changes = changesOf(line, draft);
  const save = usePayrollAction(
    () => payrollApi.saveItems({ period, branchId }, changes),
    "items",
  );
  const actions: DrawerAction[] = [
    {
      label: t("v2.common.close", "Đóng"),
      variant: "outline",
      onClick: onClose,
    },
    ...(editable
      ? [
          {
            label: t("v2.common.save", "Lưu"),
            primary: true,
            disabled: !changes.length || save.isPending,
            loading: save.isPending,
            onClick: () => save.mutate(undefined),
          },
        ]
      : []),
  ];
  return (
    <V2StandardDrawer
      id="payslip"
      open
      mode={editable ? "edit" : "view"}
      confirmOnClose={editable && changes.length > 0}
      onClose={onClose}
      icon={<Wallet className="h-4 w-4" />}
      title={line.fullName}
      subtitle={`${line.employeeCode} · ${p("slip.title", { month: monthLabel(period) })}`}
      layout="1-column"
      size="md"
      actions={actions}
    >
      <PayslipStatusSection
        period={period}
        branchId={branchId}
        employeeId={line.employeeId}
        slip={slip}
        canUpdate={canUpdate}
      />
      <PayslipView line={line} />
      {editable && (
        <DrawerSection title={p("slip.items")}>
          <PayItemsEditor value={draft} onChange={setDraft} />
        </DrawerSection>
      )}
    </V2StandardDrawer>
  );
}
