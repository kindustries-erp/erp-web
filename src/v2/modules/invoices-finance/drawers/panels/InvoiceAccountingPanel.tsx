import * as React from "react";
import type { InvoiceRow } from "@/v2/core/invoices";
import {
  JournalStatusBadge,
  formatJournalDate,
  type JournalEntryLine,
} from "@/v2/core/journal-entries";
import { ClassificationAccounts } from "@/v2/core/posting-rules";
import {
  DrawerSection,
  V2AlertBanner,
  V2DrawerLinesTable,
  V2DrawerRowList,
  V2Loading,
  V2Text,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  extractV2ApiError,
  isForbiddenError,
} from "@/v2/shared/utils/v2ApiError";
import { useInvoiceJournalEntryQuery } from "../../api/queries/useInvoiceDrawerQueries";

const K = "v2.invoices.accounting";

const money = (value: number) => (value ? value.toLocaleString("vi-VN") : "");

const renderCell = (column: V2DrawerLinesColumn, line: JournalEntryLine) => {
  switch (column.id) {
    case "account":
      return [line.accountCode, line.accountName].filter(Boolean).join(" - ");
    case "description":
      return line.description || "—";
    case "debit":
      return money(line.debit);
    default:
      return money(line.credit);
  }
};

/** Tab con Hạch toán, chỉ xem: bút toán của hóa đơn, chưa có thì tài khoản dự kiến theo phân loại. */
export const InvoiceAccountingPanel: React.FC<{ invoice: InvoiceRow }> = ({
  invoice,
}) => {
  const { t } = useV2Translation();
  const query = useInvoiceJournalEntryQuery(invoice.id);
  const title = t(`${K}.title`, "Bút toán hạch toán");
  const entry = query.data;

  if (query.isPending) {
    return (
      <DrawerSection title={title}>
        <V2Loading
          className="py-6"
          text={t(`${K}.loading`, "Đang tải bút toán...")}
        />
      </DrawerSection>
    );
  }
  if (query.error) {
    return (
      <DrawerSection title={title}>
        <V2AlertBanner>
          {isForbiddenError(query.error)
            ? t(`${K}.forbidden`, "Bạn không có quyền xem bút toán")
            : extractV2ApiError(
                query.error,
                t(`${K}.loadFailed`, "Không tải được bút toán"),
              )}
        </V2AlertBanner>
      </DrawerSection>
    );
  }
  if (!entry) {
    return (
      <DrawerSection title={title}>
        <div className="flex flex-col gap-3">
          <V2Text as="p" color="muted">
            {t(`${K}.empty`, "Hóa đơn chưa có bút toán")}
          </V2Text>
          <V2Text as="p" variant="caption" color="muted">
            {t(
              `${K}.emptyHint`,
              "Bút toán được tạo ở màn Sổ nhật ký khi đồng bộ hạch toán, theo tài khoản của phân loại hóa đơn.",
            )}
          </V2Text>
          <ClassificationAccounts
            scope="INVOICE"
            direction={invoice.direction}
            classificationCode={invoice.categoryCode ?? null}
          />
        </div>
      </DrawerSection>
    );
  }

  const lines = entry.lines ?? [];
  const sum = (side: "debit" | "credit") =>
    lines
      .reduce((total, line) => total + line[side], 0)
      .toLocaleString("vi-VN");

  return (
    <DrawerSection
      title={title}
      count={lines.length}
      titleExtra={<JournalStatusBadge status={entry.status} t={t} />}
    >
      <div className="flex flex-col gap-3">
        <V2DrawerRowList
          rows={[
            {
              key: "entryNo",
              label: t(`${K}.entryNo`, "Số bút toán"),
              value: entry.entryNo || "—",
            },
            {
              key: "entryDate",
              label: t(`${K}.entryDate`, "Ngày hạch toán"),
              value: formatJournalDate(entry.entryDate),
            },
            {
              key: "description",
              label: t(`${K}.description`, "Diễn giải"),
              value: entry.description || "—",
              multiline: true,
            },
          ]}
        />
        <V2DrawerLinesTable<JournalEntryLine>
          ariaLabel={title}
          columns={[
            {
              id: "account",
              header: t(`${K}.account`, "Tài khoản"),
              grow: true,
              minWidth: 200,
              wrap: true,
            },
            {
              id: "description",
              header: t(`${K}.description`, "Diễn giải"),
              width: 240,
              wrap: true,
            },
            {
              id: "debit",
              header: t(`${K}.debit`, "Nợ"),
              width: 130,
              align: "right",
            },
            {
              id: "credit",
              header: t(`${K}.credit`, "Có"),
              width: 130,
              align: "right",
            },
          ]}
          rows={lines}
          getRowKey={(line) => line.id}
          renderCell={renderCell}
          footerLabel={t(`${K}.total`, "Tổng cộng")}
          footerCells={{ debit: sum("debit"), credit: sum("credit") }}
        />
      </div>
    </DrawerSection>
  );
};
InvoiceAccountingPanel.displayName = "InvoiceAccountingPanel";
