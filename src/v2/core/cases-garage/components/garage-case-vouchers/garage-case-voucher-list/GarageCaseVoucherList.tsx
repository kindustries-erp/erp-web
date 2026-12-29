import type * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell/v2TableDate";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatGarageMoney } from "../../../cases/garageCaseMoney.format";
import {
  garageCaseVoucherMoney,
  garageVoucherStatusBadge,
  isKnownGarageVoucherStatus,
  sortGarageCaseVouchers,
  summarizeGarageCaseVouchers,
} from "../garageCaseVouchers.helper";
import type { GarageCaseVoucherItem } from "../garageCaseVouchers.type";
import { GarageCaseVoucherWarningBadge } from "../garage-case-voucher-warning-badge";

export interface GarageCaseVoucherListProps {
  items: GarageCaseVoucherItem[];
  /** Còn phải thu của phiếu (từ số tài chính); `undefined` thì không hiện dòng này. */
  outstanding?: number | null;
  /** Nút cạnh tiêu đề, ví dụ "Tạo phiếu thu/chi". */
  actions?: React.ReactNode;
  /** Tên phần; bỏ trống thì là "Phiếu thu chi". */
  title?: string;
  /** Thu gọn sẵn, bấm mở mới xem. */
  collapsed?: boolean;
  "data-testid"?: string;
}

/** Phiếu thu chi garage V2 của một phiếu dịch vụ: tổng đã thu chi và bảng phiếu, chỉ xem. */
export function GarageCaseVoucherList({
  items,
  outstanding,
  actions,
  title,
  collapsed,
  "data-testid": testId,
}: GarageCaseVoucherListProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseVouchers.${key}`);
  const totals = summarizeGarageCaseVouchers(items);
  const rows = sortGarageCaseVouchers(items);

  const summaryRows = [
    { key: "receiptPaid", value: totals.receiptPaid },
    { key: "paymentPaid", value: totals.paymentPaid },
    { key: "receiptOther", value: totals.receiptOther, optional: true },
    { key: "paymentOther", value: totals.paymentOther, optional: true },
    { key: "receiptPending", value: totals.receiptPending, optional: true },
    { key: "paymentPending", value: totals.paymentPending, optional: true },
  ]
    .filter((row) => !row.optional || row.value > 0)
    .map(({ key, value }) => ({
      key,
      label: tr(`summary.${key}`),
      value: formatGarageMoney(value),
    }));
  if (outstanding !== undefined) {
    summaryRows.push({
      key: "outstanding",
      label: tr("summary.outstanding"),
      value: outstanding === null ? "—" : formatGarageMoney(outstanding),
    });
  }

  const subtitle = (row: GarageCaseVoucherItem) =>
    [
      formatDateTimeParts(row.transDate)?.date,
      row.payerType ? tr(`payer.${row.payerType}`) : null,
      row.partnerName,
    ]
      .filter(Boolean)
      .join(" · ");

  const cells: Record<string, (row: GarageCaseVoucherItem) => React.ReactNode> =
    {
      voucher: (row) => (
        <V2Stack gap="none" className="min-w-0">
          <V2Stack className="flex-row flex-wrap items-center gap-1">
            <V2Text variant="caption" weight="semibold">
              {row.voucherCode}
            </V2Text>
            <V2Badge
              variant={row.voucherType === "PAYMENT" ? "secondary" : "default"}
              size="xs"
            >
              {tr(`type.${row.voucherType}`)}
            </V2Badge>
            <GarageCaseVoucherWarningBadge codes={row.warnings} />
          </V2Stack>
          <V2Text variant="caption" color="muted">
            {subtitle(row) || "—"}
          </V2Text>
          {garageCaseVoucherMoney(row).other > 0 && (
            <V2Text variant="caption" color="muted">
              {t("v2.garageCaseVouchers.shareOther", {
                amount: formatGarageMoney(garageCaseVoucherMoney(row).other),
                note: row.caseShare?.otherNote ?? "—",
              })}
            </V2Text>
          )}
        </V2Stack>
      ),
      status: (row) => (
        <V2Badge variant={garageVoucherStatusBadge(row.status)} size="xs">
          {isKnownGarageVoucherStatus(row.status)
            ? tr(`status.${row.status}`)
            : row.status}
        </V2Badge>
      ),
      amount: (row) => formatGarageMoney(garageCaseVoucherMoney(row).total),
    };

  return (
    <DrawerSection
      title={title ?? tr("title")}
      count={rows.length}
      titleExtra={actions}
      collapsible={collapsed}
      defaultCollapsed={collapsed}
    >
      <V2Stack gap="xs" data-testid={testId}>
        <V2DrawerRowList rows={summaryRows} />
        <V2DrawerLinesTable<GarageCaseVoucherItem>
          ariaLabel={tr("title")}
          columns={[
            {
              id: "voucher",
              header: tr("table.voucher"),
              grow: true,
              minWidth: 180,
              wrap: true,
            },
            { id: "status", header: tr("table.status"), width: 104 },
            {
              id: "amount",
              header: tr("table.amount"),
              width: 120,
              align: "right",
            },
          ]}
          rows={rows}
          getRowKey={(row) => row.id}
          renderCell={(column, row) => cells[column.id]?.(row)}
          emptyLabel={tr("empty")}
        />
        {rows.some((row) => row.status === "CANCELLED") && (
          <V2Text variant="caption" color="muted">
            {tr("cancelledNote")}
          </V2Text>
        )}
      </V2Stack>
    </DrawerSection>
  );
}
