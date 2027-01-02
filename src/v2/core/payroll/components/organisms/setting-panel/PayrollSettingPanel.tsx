import * as React from "react";
import { Plus } from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { payrollApi } from "../../../api/payrollApi";
import {
  usePayrollAction,
  usePayrollSettingsQuery,
} from "../../../api/payrollQueries";
import { payMoney, payPercent, sumRates } from "../../../domain/payroll.rules";
import type {
  PayrollSetting,
  StatutoryRules,
} from "../../../domain/payroll.types";
import { PayrollSettingDrawer } from "../../../drawers/PayrollSettingDrawer";
import { usePayrollText } from "../../../hooks/usePayrollText";

const NUMBERS: readonly [string, (rules: StatutoryRules) => string][] = [
  ["employee", (r) => payPercent(sumRates(r.employee))],
  ["employer", (r) => payPercent(sumRates(r.employer))],
  ["socialCap", (r) => payMoney(r.socialCap)],
  ["insuranceFloor", (r) => payMoney(r.insuranceFloor)],
  ["personalDeduction", (r) => payMoney(r.personalDeduction)],
  ["dependentDeduction", (r) => payMoney(r.dependentDeduction)],
];

export interface PayrollSettingPanelProps {
  period: string;
  canUpdate: boolean;
  canApprove: boolean;
}

/** Các bộ mức pháp định theo tháng: xem, thêm, sửa và duyệt. */
export function PayrollSettingPanel({
  period,
  canUpdate,
  canApprove,
}: PayrollSettingPanelProps) {
  const p = usePayrollText();
  const { t } = useV2Translation();
  const query = usePayrollSettingsQuery();
  const rows = React.useMemo(() => query.data ?? [], [query.data]);
  const [edit, setEdit] = React.useState<{
    row: PayrollSetting;
    isNew: boolean;
  } | null>(null);
  const [approving, setApproving] = React.useState<PayrollSetting | null>(null);
  const approve = usePayrollAction(payrollApi.approveSetting, "approved", () =>
    setApproving(null),
  );
  const columns = React.useMemo<V2Column<PayrollSetting>[]>(
    () => [
      {
        key: "effectiveFrom",
        label: p("fields.effectiveFrom"),
        size: 180,
        mobileSlot: "title",
        cell: (row) => monthLabel(row.effectiveFrom),
      },
      {
        key: "status",
        label: p("fields.status"),
        size: 130,
        mobileSlot: "badge",
        cell: (row) => (
          <V2Badge size="sm" variant={row.approvedAt ? "success" : "warning"}>
            {p(row.approvedAt ? "settings.approved" : "settings.pending")}
          </V2Badge>
        ),
      },
      ...NUMBERS.map<V2Column<PayrollSetting>>(([key, textOf]) => ({
        key,
        label: p(`settings.${key}`),
        size: 230,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => textOf(row.rules),
      })),
      {
        key: "action",
        label: p("fields.action"),
        size: 170,
        mobileSlot: "meta",
        cell: (row) => (
          <div className="flex gap-2">
            <V2Button
              size="sm"
              variant="outline"
              onClick={() => setEdit({ row, isNew: false })}
            >
              {p("settings.open")}
            </V2Button>
            {canApprove && !row.approvedAt && (
              <V2Button size="sm" onClick={() => setApproving(row)}>
                {p("settings.approve")}
              </V2Button>
            )}
          </div>
        ),
      },
    ],
    [p, canApprove],
  );
  const month = approving ? monthLabel(approving.effectiveFrom) : "";

  return (
    <div className="space-y-3" data-testid="payroll-settings">
      <V2Text as="p" variant="body-sm" color="muted">
        {p("settings.hint")}
      </V2Text>
      {canUpdate && rows[0] && (
        <div className="flex justify-end">
          <V2Button
            size="sm"
            variant="outline"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => setEdit({ row: rows[0], isNew: true })}
          >
            {p("settings.add")}
          </V2Button>
        </div>
      )}
      <V2StandardTable<PayrollSetting>
        tableId="payroll-settings"
        mode="client"
        columns={columns}
        items={rows}
        loading={query.isFetching}
        getRowKey={(row) => row.id}
        hideToolbar
        hidePagination
        enableColumnVisibility={false}
        emptyLabel={p("settings.empty")}
      />
      {edit && (
        <PayrollSettingDrawer
          key={`${edit.row.id}-${edit.isNew}`}
          row={edit.row}
          isNew={edit.isNew}
          period={period}
          canUpdate={canUpdate}
          onClose={() => setEdit(null)}
        />
      )}
      <V2ConfirmModal
        open={Boolean(approving)}
        variant="warning"
        title={p("settings.approveTitle", { month })}
        message={
          approving
            ? p("settings.approveMessage", {
                employee: payPercent(sumRates(approving.rules.employee)),
                employer: payPercent(sumRates(approving.rules.employer)),
                personal: payMoney(approving.rules.personalDeduction),
              })
            : ""
        }
        confirmLabel={p("settings.approve")}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={approve.isPending}
        onConfirm={() => {
          if (approving) approve.mutate(approving);
        }}
        onCancel={() => setApproving(null)}
      />
    </div>
  );
}
