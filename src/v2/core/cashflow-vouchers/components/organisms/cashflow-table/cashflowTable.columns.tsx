import {
  V2TableDateCell,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import {
  CashflowOverdueBucket,
  cashflowOverdueDays,
} from "../../../domain/rules/cashflowStatus.rule";
import {
  CashflowVoucherStatus,
  type CashflowVoucherRecord,
} from "../../../domain/types/cashflowVoucher.types";
import { CashflowStatusBadge } from "../../molecules/cashflow-status-badge";
import { buildCashflowAmountColumns } from "./cashflowTable.amounts";
import { buildCashflowTextColumns } from "./cashflowTable.text";

type Translate = (key: string, fallback?: string) => string;
type Option = { value: string; label: string };

export interface CashflowColumnOptions {
  openDetail: (id: string) => void;
  /** Thêm cột "Quá hạn" và lọc theo nhóm quá hạn (tab Dự thu chi). */
  withOverdue?: boolean;
}

const k = (key: string) => `v2.cashflowVouchers.${key}`;

/** Cột bảng phiếu thu chi. STT do bảng tự render. Khóa cột trùng khóa lọc/sắp của API. */
export const buildCashflowColumns = (
  t: Translate,
  { openDetail, withOverdue }: CashflowColumnOptions,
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
      size: 110,
      mobileSlot: "subtitle",
      cell: (row) => <V2TableDateCell date={row.transDate} />,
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
          onTextClick={() => openDetail(row.id)}
        />
      ),
    },
    {
      key: "voucherType",
      ...headerFilter.select(
        t(k("fields.voucherType"), "Loại"),
        opt("type", ["RECEIPT", "PAYMENT"]),
      ),
      size: 80,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span">
          {t(k(`type.${row.voucherType}`), row.voucherType)}
        </V2Text>
      ),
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

  if (withOverdue) {
    columns.push({
      key: "overdueBucket",
      ...headerFilter.select(
        t(k("fields.overdue"), "Quá hạn"),
        opt("overdue", Object.values(CashflowOverdueBucket)),
      ),
      size: 120,
      mobileSlot: "meta",
      cell: (row) => {
        const days = cashflowOverdueDays(row);
        return days && days > 0 ? (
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
  }

  return [...columns, ...buildCashflowTextColumns(t)];
};
