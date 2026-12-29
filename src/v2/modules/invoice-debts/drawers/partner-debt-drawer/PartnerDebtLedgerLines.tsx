import * as React from "react";
import { JournalSourceLink } from "@/v2/core/journal-entries";
import type { JournalSourceType } from "@/v2/core/journal-entries";
import {
  DrawerSection,
  V2AlertBanner,
  V2Badge,
  V2DrawerLinesTable,
  V2Loading,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { V2TablePagination } from "@/v2/shared/components/molecules/v2-table-pagination";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { LedgerDebtScope } from "../../api/invoiceDebtsApi";
import { usePartnerLedgerLinesQuery } from "../../api/queries/useInvoiceDebtsQuery";
import type { LedgerDebtLine } from "../../domain/entities/invoiceDebt";

const K = "v2.invoiceDebts.ledger";

const isoToVi = (value?: string | null) =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "—";

const money = (value: number) => (value ? formatNumber(value) : "—");

/**
 * Sổ chi tiết 131/331 của đối tác trong chi nhánh đang xem: từng dòng bút toán chờ duyệt và đã duyệt,
 * có cột Y để thấy khoản không hóa đơn; bấm vào nguồn để mở chứng từ.
 */
export const PartnerDebtLedgerLines: React.FC<{ scope: LedgerDebtScope }> = ({
  scope,
}) => {
  const { t } = useV2Translation();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(20);
  const query = usePartnerLedgerLinesQuery(scope, page, pageSize);
  const title = t(`${K}.title`, "Sổ chi tiết công nợ");

  const columns: V2DrawerLinesColumn[] = [
    { id: "date", header: t(`${K}.date`, "Ngày"), width: 96 },
    { id: "source", header: t(`${K}.source`, "Chứng từ"), width: 170 },
    {
      id: "description",
      header: t(`${K}.description`, "Diễn giải"),
      grow: true,
      minWidth: 200,
    },
    { id: "account", header: t(`${K}.account`, "TK"), width: 80 },
    { id: "flag", header: "Y", width: 50, align: "center" },
    { id: "debit", header: t(`${K}.debit`, "Nợ"), width: 120, align: "right" },
    {
      id: "credit",
      header: t(`${K}.credit`, "Có"),
      width: 120,
      align: "right",
    },
    { id: "status", header: t(`${K}.status`, "Trạng thái"), width: 110 },
  ];

  const renderCell = (column: V2DrawerLinesColumn, row: LedgerDebtLine) => {
    switch (column.id) {
      case "date":
        return isoToVi(row.entryDate);
      case "source":
        return row.sourceType ? (
          <JournalSourceLink
            t={t}
            entry={{
              sourceType: row.sourceType as JournalSourceType,
              sourceId: row.sourceId,
              reference: row.entryNo,
            }}
          />
        ) : (
          (row.entryNo ?? "—")
        );
      case "description":
        return (
          <V2Text as="span" variant="body-sm">
            {row.description ?? "—"}
          </V2Text>
        );
      case "account":
        return row.accountCode;
      case "flag":
        return String(row.invoiceFlag);
      case "status":
        return (
          <V2Badge
            size="xs"
            variant={row.status === "POSTED" ? "success" : "warning"}
          >
            {row.status === "POSTED"
              ? t(`${K}.posted`, "Đã duyệt")
              : t(`${K}.pending`, "Chờ duyệt")}
          </V2Badge>
        );
      default:
        return (
          <V2Text as="span" variant="body-sm" className="tabular-nums">
            {money(column.id === "debit" ? row.debit : row.credit)}
          </V2Text>
        );
    }
  };

  return (
    <DrawerSection title={title} count={query.data?.pagination?.total}>
      {query.error ? (
        <V2AlertBanner>
          {extractV2ApiError(
            query.error,
            t(`${K}.failed`, "Không tải được sổ chi tiết công nợ"),
          )}
        </V2AlertBanner>
      ) : !query.data ? (
        <V2Loading
          className="py-6"
          text={t(`${K}.loading`, "Đang tải sổ chi tiết...")}
        />
      ) : (
        <div className="flex flex-col gap-2" data-testid="partner-debt-ledger">
          <V2DrawerLinesTable<LedgerDebtLine>
            ariaLabel={title}
            columns={columns}
            rows={query.data.items}
            getRowKey={(row) => row.id}
            renderCell={renderCell}
            emptyLabel={t(
              `${K}.empty`,
              "Chưa có bút toán 131/331 nào cho đối tác này",
            )}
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
PartnerDebtLedgerLines.displayName = "PartnerDebtLedgerLines";
