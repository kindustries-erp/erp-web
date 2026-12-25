import * as React from "react";
import { Eye } from "lucide-react";
import {
  V2Button,
  V2CopyButton,
  V2Text,
  V2Tooltip,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { isOriginalInvoiceUnknown } from "../../../domain/rules/invoiceRelation.rule";
import {
  InvoiceRelationLine,
  InvoiceUnknownOriginal,
} from "../invoice-relation-line";
import type { V2InvoiceNoCellProps } from "./V2InvoiceNoCell.type";

/** Số liên kết hiện trong ô; nhiều hơn thì xem trong drawer. */
const MAX_RELATIONS = 2;

/** Nút phụ trong ô: hiện khi rê chuột hoặc focus; màn cảm ứng không có hover nên luôn hiện. */
const HOVER_ACTION =
  "h-5 w-5 shrink-0 p-0 text-muted-fg opacity-0 transition-opacity hover:bg-transparent hover:text-foreground focus-visible:opacity-100 group-hover/invno:opacity-100 [@media(hover:none)]:opacity-100";

/** Ô Số HĐ V2 (kèm ký hiệu nếu `showSerial`), mỗi giá trị có nút copy; hóa đơn liên quan ở dòng dưới. */
export const V2InvoiceNoCell: React.FC<V2InvoiceNoCellProps> = ({
  invoice,
  onOpen,
  onOpenRelated,
  showSerial = true,
}) => {
  const { t } = useV2Translation();
  const invoiceNo = invoice.invoiceNo?.trim() || "";
  const serialNo = invoice.serialNo?.trim() || "";

  if (!invoiceNo && !serialNo) {
    return (
      <V2Text as="span" variant="body-sm" color="muted">
        —
      </V2Text>
    );
  }

  const handleOpenDetail = (event: React.MouseEvent) => {
    event.stopPropagation();
    onOpen();
  };

  const invoiceTooltip = invoiceNo
    ? `${t("v2.invoices.columns.invoiceNoPrefix", "Số HĐ")}: ${invoiceNo}`
    : "—";
  const relations = invoice.relations ?? [];
  const hiddenCount = relations.length - MAX_RELATIONS;

  const viewDetailLabel = t(
    "v2.invoices.columns.viewDetail",
    "Xem chi tiết hóa đơn",
  );

  return (
    // Ô tự có tooltip: báo bảng đừng bọc tooltip nữa, vì lúc bọc `<td>` bị dựng lại và mất cú bấm copy
    <div
      data-ellipsis-tooltip="true"
      className="flex w-full min-w-0 flex-col justify-center gap-0.5"
    >
      <div className="group/invno flex min-w-0 items-center gap-1">
        <V2Tooltip content={invoiceTooltip}>
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            className="h-auto shrink-0 justify-start p-0 text-xs font-semibold leading-tight text-primary hover:bg-transparent hover:underline"
            onClick={handleOpenDetail}
          >
            {invoiceNo || "—"}
          </V2Button>
        </V2Tooltip>
        {invoiceNo && (
          <V2CopyButton
            value={invoiceNo}
            label={t("v2.invoices.columns.copyInvoiceNo", "Copy Số HĐ")}
            className={HOVER_ACTION}
          />
        )}
        {showSerial && serialNo && (
          <>
            <V2Tooltip
              content={`${t("v2.invoices.columns.serialNoPrefix", "Ký hiệu")}: ${serialNo}`}
            >
              <V2Text
                as="span"
                variant="caption"
                color="muted"
                truncate
                className="min-w-0 font-mono text-[11px] leading-tight select-text"
              >
                {serialNo}
              </V2Text>
            </V2Tooltip>
            <V2CopyButton
              value={serialNo}
              label={t("v2.invoices.columns.copySerialNo", "Copy Ký hiệu")}
              className={HOVER_ACTION}
            />
          </>
        )}
        <V2Tooltip content={viewDetailLabel}>
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            className={HOVER_ACTION}
            onClick={handleOpenDetail}
            aria-label={viewDetailLabel}
          >
            <Eye className="h-3.5 w-3.5" />
          </V2Button>
        </V2Tooltip>
      </div>

      {isOriginalInvoiceUnknown(invoice) && <InvoiceUnknownOriginal />}
      {relations.slice(0, MAX_RELATIONS).map((relation) => (
        <InvoiceRelationLine
          key={`${relation.role}-${relation.id ?? relation.invoiceNo}`}
          relation={relation}
          onOpen={onOpenRelated}
        />
      ))}
      {hiddenCount > 0 && (
        <V2Text as="span" variant="caption" color="muted">
          +{hiddenCount}
        </V2Text>
      )}
    </div>
  );
};
