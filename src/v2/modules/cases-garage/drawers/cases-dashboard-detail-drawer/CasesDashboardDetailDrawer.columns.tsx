import { GarageVoucherNameText } from "@/v2/core/cases-garage";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount, formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { CasesDashboardVehicleRowView } from "../../domain/casesDashboard.view";

export function buildDashboardDetailColumns(
  t: (key: string, fallback: string) => string,
  onCaseOpen?: (caseId: string) => void,
): V2Column<CasesDashboardVehicleRowView>[] {
  const c = (key: string, fallback: string) =>
    t(`v2.casesDashboardGarage.columns.${key}`, fallback);

  return [
    {
      key: "licensePlate",
      label: c("plate", "Biển số"),
      size: 130,
      cell: (row) => (
        <V2Text as="span" variant="body-sm" weight="semibold">
          {row.licensePlate}
        </V2Text>
      ),
    },
    {
      key: "caseCount",
      label: c("caseCount", "Số lệnh"),
      size: 95,
      align: TableColumnAlign.RIGHT,
      cell: (row) => (
        <V2Text as="span" variant="body-sm" className="font-mono tabular-nums">
          {formatNumber(row.caseCount)}
        </V2Text>
      ),
    },
    {
      key: "caseCodes",
      label: c("caseCode", "Số phiếu"),
      size: 200,
      cell: (row) =>
        onCaseOpen && row.primaryCaseId ? (
          <V2Button
            variant="ghost"
            size="xs"
            onClick={() => onCaseOpen(row.primaryCaseId!)}
            className="h-auto px-0 py-0 text-left font-medium text-primary hover:underline"
          >
            {row.caseCodes}
          </V2Button>
        ) : (
          <V2Text variant="body-sm">{row.caseCodes}</V2Text>
        ),
    },
    {
      key: "customerName",
      label: c("customer", "Khách hàng"),
      size: 220,
      cell: (row) => (
        <div className="flex flex-col">
          <V2Text as="span" variant="body-sm">
            {row.customerName}
          </V2Text>
          <GarageVoucherNameText
            customerName={row.customerName}
            voucherName={row.voucherCustomerName}
          />
        </div>
      ),
    },
    {
      key: "amount",
      label: c("amount", "Tiền"),
      size: 150,
      align: TableColumnAlign.RIGHT,
      cell: (row) => (
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          className="tabular-nums"
        >
          {formatAmount(row.amount)}
        </V2Text>
      ),
      summary: {
        variant: "amount",
        accessor: (r) => r.amount,
        metricTitle: c("amount", "Tiền"),
      },
    },
  ];
}
