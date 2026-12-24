import * as React from "react";
import type { InvoiceDto } from "@/v2/core/invoices";
import {
  DrawerSection,
  V2AlertBanner,
  V2DrawerLinesTable,
  V2Loading,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { V2TablePagination } from "@/v2/shared/components/molecules/v2-table-pagination";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { PartnerDebtScope } from "../../api/invoiceDebtsApi";
import { usePartnerDebtInvoicesQuery } from "../../api/queries/useInvoiceDebtsQuery";

const K = "v2.invoiceDebts.drawer";

const isoToVi = (value?: string | null) =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "—";

const money = (value?: number | string | null) =>
  value == null || value === "" ? "—" : formatNumber(Number(value));

/** Hóa đơn của đối tác trong chi nhánh đang xem, mới nhất trước; phân trang ở server. */
export const PartnerDebtInvoices: React.FC<{ scope: PartnerDebtScope }> = ({
  scope,
}) => {
  const { t } = useV2Translation();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const query = usePartnerDebtInvoicesQuery(scope, page, pageSize);
  const title = t(`${K}.invoices`, "Hóa đơn");

  const columns: V2DrawerLinesColumn[] = [
    { id: "date", header: t(`${K}.invoiceDate`, "Ngày lập"), width: 100 },
    {
      id: "invoiceNo",
      header: t(`${K}.invoiceNo`, "Số / Ký hiệu HĐ"),
      grow: true,
      minWidth: 180,
    },
    ...(
      [
        ["total", "totalAmount", "Tổng tiền"],
        ["remaining", "remainingAmount", "Còn lại"],
      ] as const
    ).map(([id, label, fallback]) => ({
      id,
      header: t(`${K}.${label}`, fallback),
      width: 150,
      align: "right" as const,
    })),
  ];

  const renderCell = (column: V2DrawerLinesColumn, row: InvoiceDto) => {
    if (column.id === "date") return isoToVi(row.invoiceDate);
    if (column.id === "invoiceNo")
      return (
        <V2Text as="span" variant="body-sm" className="font-semibold">
          {[row.serialNo, row.invoiceNo].filter(Boolean).join(" - ") || "—"}
        </V2Text>
      );
    return (
      <V2Text as="span" variant="body-sm" className="tabular-nums">
        {money(column.id === "total" ? row.totalAmount : row.remainingAmount)}
      </V2Text>
    );
  };

  return (
    <DrawerSection title={title} count={query.data?.pagination?.total}>
      {query.error ? (
        <V2AlertBanner>
          {extractV2ApiError(
            query.error,
            t(`${K}.invoicesFailed`, "Không tải được danh sách hóa đơn"),
          )}
        </V2AlertBanner>
      ) : !query.data ? (
        <V2Loading
          className="py-6"
          text={t(`${K}.invoicesLoading`, "Đang tải danh sách hóa đơn...")}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <V2DrawerLinesTable<InvoiceDto>
            ariaLabel={title}
            columns={columns}
            rows={query.data.items}
            getRowKey={(row) => row.id}
            renderCell={renderCell}
            emptyLabel={t(`${K}.invoicesEmpty`, "Không có hóa đơn nào")}
          />
          <V2TablePagination
            page={page}
            pageSize={pageSize}
            total={query.data.pagination?.total ?? 0}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
      )}
    </DrawerSection>
  );
};
PartnerDebtInvoices.displayName = "PartnerDebtInvoices";
