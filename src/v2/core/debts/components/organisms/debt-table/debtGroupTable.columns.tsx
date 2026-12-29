import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { DEBT_AGING_BUCKETS } from "../../../domain/rules/debtAging.rule";
import { debtGroupLabel } from "../../../domain/rules/debtGroupBy.rule";
import type {
  DebtDirection,
  DebtGroupBy,
  DebtGroupRow,
} from "../../../domain/types/debtGroup.types";
import { DebtCustomerCell } from "./DebtCustomerCell";
import { DebtVehicleCell, DebtVehicleInfoCell } from "./DebtVehicleCell";
import { buildDebtMonthColumns } from "./debtMonthTable.columns";
import {
  debtAmountColumn,
  debtMoneyColumns,
  type DebtPaymentDetailsRenderer,
  type DebtTranslate,
} from "./debtTable.amounts";
import { withDebtInvoiceColumn } from "./debtTable.invoice";

export interface DebtGroupColumnOptions {
  direction: DebtDirection;
  groupBy: DebtGroupBy;
  openGroup: (row: DebtGroupRow) => void;
  /** Popup phiếu thu/chi của ô theo bên; module gọi API. */
  renderPaymentDetails?: DebtPaymentDetailsRenderer<DebtGroupRow>;
  /** Có cột Hóa đơn (người xem có quyền đọc hóa đơn). */
  withInvoices?: boolean;
}

/** Tên hiển thị của nhóm (giữ tên cũ cho nơi đang dùng). */
export const debtGroupDisplayLabel = (
  t: DebtTranslate,
  row: Pick<DebtGroupRow, "groupBy" | "groupKey" | "groupLabel">,
): string => debtGroupLabel(t, row);

const text = (v: string) => (
  <V2Text as="span" truncate>
    {v || "—"}
  </V2Text>
);

/** Cột bảng nhóm công nợ (phải thu hoặc phải trả). Khóa cột trùng khóa API. STT do bảng tự render. */
export function buildDebtGroupColumns(
  t: DebtTranslate,
  {
    direction,
    groupBy,
    openGroup,
    renderPaymentDetails,
    withInvoices,
  }: DebtGroupColumnOptions,
): V2Column<DebtGroupRow>[] {
  if (groupBy === "month")
    return withDebtInvoiceColumn(
      buildDebtMonthColumns(t, openGroup),
      t,
      direction,
      withInvoices,
    );
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  const titleLabel = t(`v2.debts.groupBy.${groupBy}`, groupBy);
  const groupLabelSize = groupBy === "vehicle" ? 150 : 210;
  const columns: V2Column<DebtGroupRow>[] = [
    {
      key: "groupLabel",
      ...headerFilter(titleLabel, { showBlankOption: true }),
      size: groupLabelSize,
      mobileSlot: "title",
      cell: (row) => {
        if (groupBy === "customer") {
          return (
            <DebtCustomerCell
              t={t}
              name={debtGroupDisplayLabel(t, row)}
              code={row.customerCodes}
              accountKey={row.accountKey}
              onDetailClick={() => openGroup(row)}
            />
          );
        }
        if (groupBy === "vehicle") {
          return (
            <DebtVehicleCell
              t={t}
              plate={debtGroupDisplayLabel(t, row)}
              chassis={row.chassisNumbers}
              showIcon={Boolean(row.groupLabel.trim())}
              onDetailClick={() => openGroup(row)}
            />
          );
        }
        return (
          <V2TableText
            text={debtGroupDisplayLabel(t, row)}
            enableCopy
            onDetailClick={() => openGroup(row)}
          />
        );
      },
    },
  ];
  if (groupBy !== "vehicle") {
    columns.push({
      key: "licensePlates",
      ...headerFilter(f("licensePlates", "Biển số"), { showBlankOption: true }),
      size: 130,
      mobileSlot: "subtitle",
      cell: (row) => (
        <DebtVehicleCell
          t={t}
          plate={row.licensePlates.join(", ")}
          chassis={row.chassisNumbers}
        />
      ),
    });
  }
  columns.push({
    key: "vehicleInfo",
    ...headerFilter(f("vehicleInfo", "Hãng / Dòng xe"), {
      showBlankOption: true,
    }),
    size: 150,
    mobileSlot: "hidden",
    cell: (row) => (
      <DebtVehicleInfoCell
        brand={row.vehicleBrandNames}
        model={row.vehicleModelNames}
      />
    ),
  });
  if (groupBy !== "customer") {
    columns.push({
      key: "customerNames",
      ...headerFilter(f("customerNames", "Khách hàng"), {
        showBlankOption: true,
      }),
      size: 210,
      mobileSlot: groupBy === "vehicle" ? "subtitle" : "hidden",
      cell: (row) => (
        <DebtCustomerCell
          t={t}
          name={row.customerNames}
          code={row.customerCodes}
          accountKey={row.accountKey}
        />
      ),
    });
  }
  if (groupBy !== "party") {
    columns.push({
      key: "partyNames",
      ...headerFilter(f("partyNames", "Đối tượng"), { showBlankOption: true }),
      size: 210,
      mobileSlot: "hidden",
      cell: (row) => text(row.partyNames),
    });
  }
  return [
    ...columns,
    {
      key: "caseCount",
      ...headerFilter.qty(f("caseCount", "Số phiếu")),
      size: 90,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => <V2Text as="span">{row.caseCount}</V2Text>,
    },
    ...withDebtInvoiceColumn(
      debtMoneyColumns<DebtGroupRow>(t, direction, true, renderPaymentDetails),
      t,
      direction,
      withInvoices,
    ),
    ...DEBT_AGING_BUCKETS.map((b) =>
      debtAmountColumn<DebtGroupRow>(b, t(`v2.debts.aging.${b}`, b), {
        size: 130,
      }),
    ),
    {
      key: "latestDate",
      ...headerFilter.date(f("latestDate", "Ngày gần nhất")),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => <V2TableDateCell date={row.latestDate} />,
    },
  ];
}
