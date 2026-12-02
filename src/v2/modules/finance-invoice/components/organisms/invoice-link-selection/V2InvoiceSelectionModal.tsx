import React, { useMemo } from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { invoiceLinkApi } from "@/v2/modules/finance-invoice/api/linkSources/invoiceLinkApi";
import type { InvoiceLinkDto } from "@/v2/modules/finance-invoice/api/linkSources/linkSourceDto";
import { useV2LinkPicker } from "./useV2LinkPicker";
import { V2LinkPickerModal } from "./V2LinkPickerModal";
import {
  formatLinkDate,
  formatLinkMoney,
} from "./invoice-link-selection.format";

export interface V2InvoiceSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (invoice: InvoiceLinkDto) => void;
  /** Hóa đơn đã liên kết: hiện nhãn và không cho chọn lại */
  existingInvoiceIds?: string[];
}

/** Modal chọn một hóa đơn (đầu ra hoặc đầu vào) để ghép nối vào chứng từ khác */
export function V2InvoiceSelectionModal({
  open,
  onClose,
  onSelect,
  existingInvoiceIds = [],
}: V2InvoiceSelectionModalProps) {
  const { t } = useV2Translation();
  const picker = useV2LinkPicker<InvoiceLinkDto>({
    queryKey: "invoices",
    fetchPage: invoiceLinkApi.list,
    open,
    existingIds: existingInvoiceIds,
    onSelect,
    onClose,
  });

  const columns = useMemo<V2Column<InvoiceLinkDto>[]>(() => {
    const label = (key: string) =>
      t(`v2.invoiceLinkSelection.invoice.col.${key}`);
    const text = (value: string, mono = false) => (
      <V2Text as="span" className={mono ? "font-mono text-xs" : "text-xs"}>
        {value}
      </V2Text>
    );
    return [
      {
        key: "invoiceNo",
        label: label("invoiceNo"),
        size: 150,
        cell: (row) => (
          <V2TableText
            text={[row.serialNo, row.invoiceNo].filter(Boolean).join(" ")}
            enableCopy
            tooltip
            className="font-mono text-xs"
          />
        ),
      },
      {
        key: "direction",
        label: label("direction"),
        size: 90,
        cell: (row) => (
          <V2Badge
            variant={row.direction === "IN" ? "secondary" : "outline"}
            size="xs"
          >
            {t(`v2.invoiceLinkSelection.invoice.direction.${row.direction}`)}
          </V2Badge>
        ),
      },
      {
        key: "partnerName",
        label: label("partner"),
        size: 240,
        cell: (row) => text(row.partnerName || "—"),
      },
      {
        key: "invoiceDate",
        label: label("invoiceDate"),
        size: 110,
        cell: (row) => text(formatLinkDate(row.invoiceDate), true),
      },
      {
        key: "totalAmount",
        label: label("totalAmount"),
        size: 130,
        cell: (row) => text(formatLinkMoney(row.totalAmount), true),
      },
    ];
  }, [t]);

  return (
    <V2LinkPickerModal<InvoiceLinkDto>
      open={open}
      onClose={onClose}
      title={t("v2.invoiceLinkSelection.invoice.title")}
      emptyLabel={t("v2.invoiceLinkSelection.invoice.empty")}
      loadErrorLabel={t("v2.invoiceLinkSelection.invoice.loadError")}
      tableId="v2-link-invoices"
      columns={columns}
      picker={picker}
    />
  );
}
