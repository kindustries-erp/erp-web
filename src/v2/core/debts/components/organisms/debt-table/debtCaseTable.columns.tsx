import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import type {
  DebtDirection,
  DebtGroupCaseRow,
} from "../../../domain/types/debtGroup.types";
import {
  debtMoneyColumns,
  type DebtPaymentDetailsRenderer,
  type DebtTranslate,
} from "./debtTable.amounts";
import { withDebtInvoiceColumn } from "./debtTable.invoice";

export interface DebtCaseColumnOptions {
  direction: DebtDirection;
  /** Mở phiếu (vụ việc); không truyền thì số phiếu là chữ thường */
  openCase?: (row: DebtGroupCaseRow) => void;
  /** Popup phiếu thu/chi của ô theo bên (module gọi API, lọc theo phiếu). */
  renderPaymentDetails?: DebtPaymentDetailsRenderer<DebtGroupCaseRow>;
  /** Có cột Hóa đơn (người xem có quyền đọc hóa đơn). */
  withInvoices?: boolean;
}

const text = (v: string) => (
  <V2Text as="span" truncate>
    {v || "—"}
  </V2Text>
);

/** Cột bảng phiếu trong một nhóm công nợ. Khóa cột trùng khóa API `.../cases`. */
export function buildDebtCaseColumns(
  t: DebtTranslate,
  {
    direction,
    openCase,
    renderPaymentDetails,
    withInvoices,
  }: DebtCaseColumnOptions,
): V2Column<DebtGroupCaseRow>[] {
  const f = (k: string, fb: string) => t(`v2.debts.fields.${k}`, fb);
  return [
    {
      key: "caseCode",
      ...headerFilter(f("caseCode", "Số phiếu")),
      size: 160,
      mobileSlot: "title",
      cell: (row) => {
        const code = row.caseCode?.trim() ?? "";
        const canOpen = Boolean(openCase && row.caseId);
        return (
          <V2TableText
            text={code || "—"}
            enableCopy={Boolean(code)}
            onTextClick={canOpen ? () => openCase?.(row) : undefined}
            onDetailClick={canOpen ? () => openCase?.(row) : undefined}
          />
        );
      },
    },
    {
      key: "licensePlate",
      ...headerFilter(f("licensePlates", "Biển số"), { showBlankOption: true }),
      size: 120,
      mobileSlot: "subtitle",
      cell: (row) => text(row.licensePlate),
    },
    {
      key: "customerName",
      ...headerFilter(f("customerNames", "Khách hàng"), {
        showBlankOption: true,
      }),
      size: 180,
      mobileSlot: "hidden",
      cell: (row) => text(row.customerName),
    },
    {
      key: "partyNames",
      ...headerFilter(f("partyNames", "Đối tượng"), { showBlankOption: true }),
      size: 180,
      mobileSlot: "hidden",
      cell: (row) => text(row.partyNames),
    },
    {
      key: "statusName",
      ...headerFilter(f("statusName", "Trạng thái")),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) => text(row.statusName),
    },
    {
      key: "oldestDate",
      ...headerFilter.date(f("completionDate", "Ngày tính nợ")),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => <V2TableDateCell date={row.oldestDate} />,
    },
    ...withDebtInvoiceColumn(
      debtMoneyColumns<DebtGroupCaseRow>(
        t,
        direction,
        true,
        renderPaymentDetails,
      ),
      t,
      direction,
      withInvoices,
    ),
  ];
}
