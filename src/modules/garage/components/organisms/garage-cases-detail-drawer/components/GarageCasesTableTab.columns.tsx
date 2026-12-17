import React from "react";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { TableDateCell } from "@/shared/components/DataTable/TableDateCell";
import { LicensePlateCell } from "@/modules/garage/components/atoms/license-plate-cell";
import { money } from "@/shared/utils/format";
import type { GarageCaseDetailRow } from "./GarageCasesTableTab.type";
import {
  renderClassificationOrDebtorCell,
  renderVatCell,
} from "./GarageCasesTableTab.cells";
import {
  createCaseCountColumn,
  createProfitColumns,
} from "./GarageCasesTableTab.columns.profit";

export interface UseGarageCasesColumnsParams {
  isPayable: boolean;
  onOpenCaseDetail?: (caseCode: string) => void;
  showProfitMetrics?: boolean;
  t: (key: string, fallback: string) => string;
}

export function createGarageCasesColumns({
  isPayable,
  onOpenCaseDetail,
  showProfitMetrics = false,
  t,
}: UseGarageCasesColumnsParams): V2Column<GarageCaseDetailRow>[] {
  const baseColumns: V2Column<GarageCaseDetailRow>[] = [
    {
      key: "bienSoXe",
      label: t("cases.columns.licensePlate", "Biển số xe"),
      size: 115,
      align: TableColumnAlign.CENTER,
      className: "text-center",
      cell: (row) => <LicensePlateCell licensePlate={row.bienSoXe} />,

      summary: { variant: "label", label: t("common.total", "Tổng cộng:") },
    },
    {
      key: "soChungTu",
      label: t("cases.columns.soChungTu", "Số phiếu"),
      size: 130,
      align: TableColumnAlign.LEFT,
      className:
        "font-mono font-bold text-xs text-primary cursor-pointer hover:underline",
      cell: (row) => {
        // Hàng xe nhiều lệnh: không bấm được (mở rộng hàng để chọn từng lệnh).
        const isMulti = (row.caseCount ?? 1) > 1;
        return (
          <span
            onClick={() =>
              !isMulti && onOpenCaseDetail?.(row.soChungTu || row.id)
            }
            title={row.soChungTu}
            className={isMulti ? "cursor-default" : undefined}
          >
            {row.soChungTu}
          </span>
        );
      },
    },
    {
      key: "ngayHoanThanh",
      label: t("cases.columns.completedDate", "Ngày HT"),
      size: 95,
      align: TableColumnAlign.CENTER,
      className: "text-center text-xs font-mono",
      cell: (row) => <TableDateCell date={row.ngayHoanThanh} format="date" />,
    },
    ...(showProfitMetrics ? [createCaseCountColumn(t)] : []),
    {
      key: "khachHangName",
      label: t("customers.detail", "Khách hàng"),
      size: 150,
      align: TableColumnAlign.LEFT,
      className: "text-xs font-medium truncate",
      cell: (row) => (
        <span title={row.khachHangName}>{row.khachHangName || "—"}</span>
      ),
    },
    {
      key: "debtorOrClassification",
      label: showProfitMetrics
        ? isPayable
          ? "Nhà cung cấp / Đối tác"
          : "Phân loại"
        : isPayable
          ? t("cases.columns.caseSubject", "Đối tượng của phiếu")
          : "Đối tượng chịu nợ",
      size: 150,
      align: TableColumnAlign.LEFT,
      className: "text-xs font-medium",
      cell: (row) => renderClassificationOrDebtorCell(row, showProfitMetrics),
    },
    {
      key: "invoiceStatus",
      label: t("cases.columns.invoiceStatus", "Hóa đơn VAT"),
      size: 110,
      align: TableColumnAlign.CENTER,
      className: "text-center",
      cell: (row) => renderVatCell(row, t),
    },
    {
      key: "billed",
      label: isPayable ? "Chi phí" : "Phát sinh",
      size: 115,
      align: TableColumnAlign.RIGHT,
      className:
        "text-right font-mono font-bold text-xs tabular-nums text-foreground",
      cell: (row) => money(isPayable ? row.cost : row.billed),
      summary: {
        variant: "amount",
        accessor: (r) => (isPayable ? r.cost : r.billed),
      },
    },
    {
      key: "paid",
      label: isPayable ? "Đã chi" : "Đã thu",
      size: 105,
      align: TableColumnAlign.RIGHT,
      className:
        "text-right font-mono font-semibold text-xs tabular-nums text-emerald-600 dark:text-emerald-400",
      cell: (row) => {
        const p = isPayable ? row.paidCost : row.paid;
        return p > 0 ? money(p) : "—";
      },
      summary: {
        variant: "amount",
        accessor: (r) => (isPayable ? r.paidCost : r.paid),
      },
    },
    {
      key: "remaining",
      label: isPayable ? "Còn phải chi" : "Còn nợ",
      size: 115,
      align: TableColumnAlign.RIGHT,
      className: "text-right font-mono font-bold text-xs tabular-nums",
      cell: (row) => {
        const rem = isPayable ? row.remainingCost : row.remaining;
        const color = isPayable
          ? "text-orange-600 dark:text-orange-400 font-extrabold"
          : "text-amber-600 dark:text-amber-400 font-extrabold";
        return (
          <span className={rem > 0 ? color : "text-muted-foreground/60"}>
            {rem > 0 ? money(rem) : "—"}
          </span>
        );
      },
      summary: {
        variant: "amount",
        accessor: (r) => (isPayable ? r.remainingCost : r.remaining),
      },
    },
  ];

  if (!showProfitMetrics) {
    return baseColumns;
  }

  return [...baseColumns, ...createProfitColumns(t)];
}
