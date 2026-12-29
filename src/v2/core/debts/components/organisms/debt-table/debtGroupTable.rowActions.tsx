import { ArrowDownLeft, ArrowUpRight, Eye } from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import type { DebtGroupRow } from "../../../domain/types/debtGroup.types";
import type { DebtTranslate } from "./debtTable.amounts";

export interface DebtGroupRowActionOptions {
  t: DebtTranslate;
  /** Có quyền tạo phiếu thu chi garage (GARAGE_CASHFLOW CREATE) */
  canCreateVoucher: boolean;
  /** Mở drawer nhóm ở đúng tab của bảng đang bấm */
  openGroup: (row: DebtGroupRow) => void;
  /** Mở drawer phiếu thu chi với loại phiếu đã chọn, điền sẵn biển số của dòng */
  createVoucher: (type: DebtVoucherType, row: DebtGroupRow) => void;
}

export type DebtVoucherType = "RECEIPT" | "PAYMENT";

/**
 * Menu dòng của bảng Phải thu / Phải trả (desktop và chuột phải).
 * Nhóm TRA CỨU luôn có; nhóm PHIẾU THU / CHI chỉ hiện khi có quyền tạo phiếu và không gộp theo tháng.
 */
export function buildDebtGroupRowActions({
  t,
  canCreateVoucher,
  openGroup,
  createVoucher,
}: DebtGroupRowActionOptions): (row: DebtGroupRow) => V2RowActionGroup[] {
  return (row) => {
    const groups: V2RowActionGroup[] = [
      {
        groupLabel: t("v2.debts.rowActions.lookupGroup", "Tra cứu"),
        items: [
          {
            label: t("v2.debts.rowActions.viewDetail", "Xem chi tiết"),
            icon: <Eye className="h-3.5 w-3.5" />,
            onClick: () => openGroup(row),
          },
        ],
      },
    ];
    // Một tháng gồm nhiều xe: tạo phiếu từ từng phiếu DV trong drawer.
    if (canCreateVoucher && row.groupBy !== "month") {
      groups.push({
        groupLabel: t("v2.debts.rowActions.voucherGroup", "Phiếu thu / chi"),
        items: [
          {
            label: t("v2.debts.rowActions.createReceipt", "Tạo phiếu thu"),
            icon: <ArrowDownLeft className="h-3.5 w-3.5" />,
            onClick: () => createVoucher("RECEIPT", row),
          },
          {
            label: t("v2.debts.rowActions.createPayment", "Tạo phiếu chi"),
            icon: <ArrowUpRight className="h-3.5 w-3.5" />,
            onClick: () => createVoucher("PAYMENT", row),
          },
        ],
      });
    }
    return groups;
  };
}
