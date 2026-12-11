import {
  V2TableDateCell,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import {
  CashflowKind,
  CashflowOverdueBucket,
  cashflowKind,
  cashflowOverdueDays,
} from "../../../domain/rules/cashflowStatus.rule";
import {
  CashflowVoucherStatus,
  type CashflowVoucherRecord,
} from "../../../domain/types/cashflowVoucher.types";
import { CashflowStatusBadge } from "../../molecules/cashflow-status-badge";
import { buildCashflowAmountColumns } from "./cashflowTable.amounts";
import {
  buildCashflowTextColumns,
  type CashflowContentFormatter,
} from "./cashflowTable.text";

type Translate = (key: string, fallback?: string) => string;
type Option = { value: string; label: string };

export interface CashflowColumnOptions {
  openDetail: (id: string) => void;
  /** Nhãn hiển thị của nội dung (module cấp); không truyền thì hiện chuỗi đã lưu. */
  formatContent?: CashflowContentFormatter;
  /** Hiện cột Số phiếu dịch vụ (`caseCode`) bên trái cột Biển số. */
  showCaseCode?: boolean;
}

const k = (key: string) => `v2.cashflowVouchers.${key}`;

/** Cột bảng phiếu thu chi. STT do bảng tự render. Khóa cột trùng khóa lọc/sắp của API. */
export const buildCashflowColumns = (
  t: Translate,
  { openDetail, formatContent, showCaseCode }: CashflowColumnOptions,
): V2Column<CashflowVoucherRecord>[] => {
  const opt = (prefix: string, keys: readonly string[]): Option[] =>
    keys.map((v) => ({ value: v, label: t(k(`${prefix}.${v}`), v) }));
  const statusOptions = Object.values(CashflowVoucherStatus).map((v) => ({
    value: v,
    label: t(
      k(`status.${v === "EXPECTED" || v === "PAID" ? `${v}_RECEIPT` : v}`),
      v,
    ),
  }));

  const columns: V2Column<CashflowVoucherRecord>[] = [
    {
      key: "transDate",
      ...headerFilter.date(t(k("fields.transDate"), "Ngày")),
      size: 120,
      mobileSlot: "subtitle",
      cell: (row) => (
        <V2TableDateCell date={row.transDate} timeFallback={row.createdAt} />
      ),
    },
    {
      key: "voucherCode",
      ...headerFilter(t(k("fields.voucherCode"), "Mã phiếu")),
      size: 150,
      mobileSlot: "title",
      cell: (row) => (
        <V2TableText
          text={row.voucherCode}
          enableCopy
          onDetailClick={() => openDetail(row.id)}
        />
      ),
    },
    {
      // Thu / Chi / Dự thu / Dự chi; lọc và sắp theo cột tính `cashflowKind` của API
      key: "cashflowKind",
      ...headerFilter.select(
        t(k("fields.voucherType"), "Loại"),
        opt("kind", Object.values(CashflowKind)),
      ),
      size: 90,
      mobileSlot: "hidden",
      accessor: cashflowKind,
      cell: (row) => {
        const kind = cashflowKind(row);
        const expected =
          kind === CashflowKind.EXPECTED_RECEIPT ||
          kind === CashflowKind.EXPECTED_PAYMENT;
        return (
          <V2Text
            as="span"
            weight={expected ? undefined : "medium"}
            color={row.voucherType === "PAYMENT" ? "destructive" : "success"}
            className={expected ? "italic opacity-80" : undefined}
          >
            {t(k(`kind.${kind}`), kind)}
          </V2Text>
        );
      },
    },
    {
      key: "status",
      ...headerFilter.select(
        t(k("fields.status"), "Trạng thái"),
        statusOptions,
      ),
      size: 120,
      mobileSlot: "badge",
      cell: (row) => (
        <CashflowStatusBadge
          status={row.status}
          voucherType={row.voucherType}
        />
      ),
    },
    ...buildCashflowAmountColumns(t),
  ];

  // Chỉ phiếu dự thu có số ngày; phiếu khác để trống. Ẩn mặc định, bật qua menu cột.
  columns.push({
    key: "overdueBucket",
    ...headerFilter.select(
      t(k("fields.overdue"), "Quá hạn"),
      opt("overdue", Object.values(CashflowOverdueBucket)),
    ),
    size: 120,
    mobileSlot: "hidden",
    defaultHidden: true,
    cell: (row) => {
      const days = cashflowOverdueDays(row);
      if (days === null) return null;
      return days > 0 ? (
        <V2Text as="span" color="destructive">
          {t(k("overdue.days"), "{{count}} ngày").replace(
            "{{count}}",
            String(days),
          )}
        </V2Text>
      ) : (
        <V2Text as="span" color="muted">
          {t(k("overdue.NOT_DUE"), "Chưa đến hạn")}
        </V2Text>
      );
    },
  });

  return [
    ...columns,
    ...buildCashflowTextColumns(t, formatContent, showCaseCode),
  ];
};
