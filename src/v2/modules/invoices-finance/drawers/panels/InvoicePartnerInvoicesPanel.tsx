import * as React from "react";
import {
  InvoiceTaxStatusBadge,
  isCountedInvoice,
  type InvoiceRow,
} from "@/v2/core/invoices";
import {
  DrawerSection,
  V2AlertBanner,
  V2Badge,
  V2Button,
  V2DrawerLinesTable,
  V2Loading,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { V2TablePagination } from "@/v2/shared/components/molecules/v2-table-pagination";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { usePartnerInvoicesQuery } from "../../api/queries/useInvoiceDrawerQueries";
import { openInvoiceDocument } from "./openInvoiceDocument";

const K = "v2.invoices.partnerInvoices";
const C = "v2.invoices.columns";

const isoToVi = (value: string) =>
  value ? value.split("-").reverse().join("/") : "—";

/** Hóa đơn cùng đối tác (cùng chiều), phân trang ở server; bấm số để mở hóa đơn. */
export const InvoicePartnerInvoicesPanel: React.FC<{ invoice: InvoiceRow }> = ({
  invoice,
}) => {
  const { t } = useV2Translation();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const query = usePartnerInvoicesQuery(
    invoice.taxCode,
    invoice.direction,
    page,
    pageSize,
  );
  const title =
    invoice.direction === "OUT"
      ? t(`${K}.titleOut`, "Hóa đơn cùng khách hàng")
      : t(`${K}.titleIn`, "Hóa đơn cùng nhà cung cấp");

  const columns: V2DrawerLinesColumn[] = [
    { id: "date", header: t(`${C}.invoiceDate`, "Ngày lập"), width: 92 },
    {
      id: "invoiceNo",
      header: t(`${C}.invoiceNo`, "Số / Ký hiệu HĐ"),
      grow: true,
      minWidth: 180,
    },
    {
      id: "status",
      header: t(`${C}.taxInvoiceStatus`, "Trạng thái HĐ"),
      width: 150,
    },
    ...(
      [
        ["preVat", "preVatAmount", "Tiền trước thuế"],
        ["vat", "vatAmount", "Tiền thuế"],
        ["total", "totalAmount", "Tổng tiền"],
        ["remaining", "remainingAmount", "Còn lại"],
      ] as const
    ).map(([id, label, fallback]) => ({
      id,
      header: t(`${C}.${label}`, fallback),
      width: 124,
      align: "right" as const,
    })),
  ];

  const renderCell = (column: V2DrawerLinesColumn, row: InvoiceRow) => {
    switch (column.id) {
      case "date":
        return isoToVi(row.invoiceDate);
      case "invoiceNo":
        return row.id === invoice.id ? (
          <span className="inline-flex items-center gap-1.5">
            <V2Text as="span" variant="body-sm" className="font-semibold">
              {row.serialNo} - {row.invoiceNo}
            </V2Text>
            <V2Badge variant="outline">{t(`${K}.current`, "Đang xem")}</V2Badge>
          </span>
        ) : (
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-auto p-0 font-semibold text-primary hover:bg-transparent hover:underline"
            onClick={() => openInvoiceDocument(row.id)}
          >
            {row.serialNo} - {row.invoiceNo}
          </V2Button>
        );
      case "status":
        return <InvoiceTaxStatusBadge invoice={row} />;
      default: {
        const amounts: Record<string, number> = {
          preVat: row.preVat,
          vat: row.vat,
          total: row.total,
          remaining: row.remainingAmount ?? row.total - row.paid,
        };
        return (
          <V2Text
            as="span"
            variant="body-sm"
            className={cn(
              "tabular-nums",
              !isCountedInvoice(row) && "text-muted-fg line-through",
            )}
          >
            {amounts[column.id].toLocaleString("vi-VN")}
          </V2Text>
        );
      }
    }
  };

  if (!invoice.taxCode) {
    return (
      <DrawerSection title={title}>
        <V2Text as="p" color="muted">
          {t(
            `${K}.noTaxCode`,
            "Hóa đơn không có mã số thuế đối tác nên không lọc được",
          )}
        </V2Text>
      </DrawerSection>
    );
  }

  return (
    <DrawerSection title={title} count={query.data?.total}>
      {query.error ? (
        <V2AlertBanner>
          {extractV2ApiError(
            query.error,
            t(`${K}.loadFailed`, "Không tải được danh sách hóa đơn"),
          )}
        </V2AlertBanner>
      ) : !query.data ? (
        <V2Loading
          className="py-6"
          text={t(`${K}.loading`, "Đang tải danh sách hóa đơn...")}
        />
      ) : (
        <div className="flex flex-col gap-2">
          <V2DrawerLinesTable<InvoiceRow>
            ariaLabel={title}
            columns={columns}
            rows={query.data.items}
            getRowKey={(row) => row.id}
            renderCell={renderCell}
            emptyLabel={t(`${K}.empty`, "Không có hóa đơn nào")}
          />
          <V2TablePagination
            page={page}
            pageSize={pageSize}
            total={query.data.total}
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
InvoicePartnerInvoicesPanel.displayName = "InvoicePartnerInvoicesPanel";
