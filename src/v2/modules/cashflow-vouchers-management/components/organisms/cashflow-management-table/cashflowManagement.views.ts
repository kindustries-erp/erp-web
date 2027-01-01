import type { V2Column } from "@/v2/shared/components";
import type { CashflowManagementRow } from "../../../api/dtos/cashflowManagement.dto";

export enum CashflowManagementView {
  OVERVIEW = "overview",
  /** Đối chiếu dòng tiền với hóa đơn: liên kết, cấn trừ, phần chưa cấn. */
  RECONCILE = "reconcile",
  ALL_COLUMNS = "all_columns",
}

export const CASHFLOW_MANAGEMENT_VIEWS = Object.values(CashflowManagementView);

export const isCashflowManagementView = (
  key: unknown,
): key is CashflowManagementView =>
  CASHFLOW_MANAGEMENT_VIEWS.includes(key as CashflowManagementView);

/** Cột hiện của từng chế độ, đúng thứ tự. Khóa của nguồn kia (sao kê / sổ quỹ) tự bỏ qua. */
const VISIBLE: Partial<Record<CashflowManagementView, readonly string[]>> = {
  [CashflowManagementView.OVERVIEW]: [
    "voucherType",
    "transDate",
    "bankCode",
    "accountNumber",
    "accountName",
    "referenceNumber",
    "description",
    "signedAmount",
    "balance",
    "partnerName",
    "cashflowPurpose",
  ],
  [CashflowManagementView.RECONCILE]: [
    "voucherType",
    "transDate",
    "accountNumber",
    "accountName",
    "referenceNumber",
    "description",
    "partnerName",
    "signedAmount",
    "invoiceStatus",
    "invoiceNo",
    "linkStatus",
    "netoffStatus",
    "unnettedAmount",
  ],
};

/**
 * Sắp cột theo chế độ xem; cột ngoài chế độ xếp cuối và ẩn sẵn (`defaultHidden`), người dùng bật lại
 * được ở menu cột. Thẻ mobile không đổi vì mobile không có chế độ xem.
 */
export const applyCashflowViewLayout = (
  columns: V2Column<CashflowManagementRow>[],
  view: CashflowManagementView,
): V2Column<CashflowManagementRow>[] => {
  const visible = VISIBLE[view];
  if (!visible) return columns;
  const shown = visible.flatMap(
    (key) => columns.find((column) => column.key === key) ?? [],
  );
  return [
    ...shown,
    ...columns
      .filter((column) => !visible.includes(column.key))
      .map((column) => ({ ...column, defaultHidden: true })),
  ];
};
