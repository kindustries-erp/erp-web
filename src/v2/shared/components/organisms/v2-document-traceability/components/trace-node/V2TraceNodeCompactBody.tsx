import React from "react";
import { Car, FileText, Lock } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { TraceabilityNode } from "../../types/traceability.type";
import type { TranslateFn } from "../../types/traceability.flow.type";
import {
  formatTraceAmount,
  formatTraceDate,
} from "../../utils/traceability.format";
import { asMoney, asText } from "../../utils/traceability.detail-rows";
import type { TraceabilityVisualMeta } from "../../utils/traceability.visual";
import {
  CompactDateAmountRow,
  getPartnerIcon,
  V2TraceTooltip,
} from "./traceNode.helper";

export interface V2TraceNodeCompactBodyProps {
  node: TraceabilityNode;
  meta: TraceabilityVisualMeta;
  t: TranslateFn;
}

const DIVIDER_BORDER =
  "border-t border-[color-mix(in_srgb,var(--border)_75%,transparent)] pt-2";

/** Phần hiển thị gọn mặc định trên thẻ: tối ưu theo PDV, Hóa đơn và Dòng tiền */
export function V2TraceNodeCompactBody({
  node,
  meta,
  t,
}: V2TraceNodeCompactBodyProps) {
  const metaMap = node.metadata ?? {};
  const amount = Number(node.netOffAmount || node.amount || 0);
  const amountText = `${meta.amountPrefix ?? ""}${formatTraceAmount(amount)}`;
  const amountCls =
    meta.amountCls ??
    (node.netOffAmount
      ? "text-success font-semibold"
      : "text-foreground font-semibold");

  if (node.restricted) {
    return (
      <>
        <div className="flex items-center gap-1.5 text-xs text-muted-fg">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          <V2Text as="span" className="truncate italic text-muted-fg">
            {t("v2.traceability.node.restricted")}
          </V2Text>
        </div>
        <CompactDateAmountRow
          dateText={formatTraceDate(node.date)}
          value="***"
          valueClassName="font-normal text-muted-fg"
        />
      </>
    );
  }

  if (node.docType === "GARAGE_CASE") {
    const plate = asText(metaMap.bienSoXe);
    const receivable =
      asMoney(metaMap.tienConPhaiThanhToan) ??
      asMoney(metaMap.tienCoThue) ??
      amount;
    const payable = asMoney(metaMap.tongPhaiTra) ?? asMoney(metaMap.chiPhi);
    const partnerLabel = node.partnerName || node.title || "—";
    return (
      <>
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-1.5 text-muted-fg">
            {getPartnerIcon(false, true)}
            <V2TraceTooltip
              content={partnerLabel !== "—" ? partnerLabel : undefined}
            >
              <V2Text
                as="span"
                className="truncate font-medium text-foreground"
              >
                {partnerLabel}
              </V2Text>
            </V2TraceTooltip>
          </div>
          {plate && (
            <V2Badge
              variant="outline"
              className="shrink-0 gap-1 rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-foreground"
            >
              <Car className="h-3 w-3 text-muted-fg" />
              {plate}
            </V2Badge>
          )}
        </div>

        <div className={cn("space-y-1.5", DIVIDER_BORDER)}>
          <div className="flex items-center justify-between text-xs text-muted-fg">
            <V2Text as="span">{formatTraceDate(node.date)}</V2Text>
            <V2Text as="span" className="font-mono text-[11px] text-muted-fg">
              {t("v2.traceability.node.detailReceivableTotal")}:{" "}
              <strong className="font-semibold text-success">
                {formatTraceAmount(receivable)}
              </strong>
            </V2Text>
          </div>
          <div className="flex items-center justify-between font-mono text-xs">
            <V2Text as="span" className="font-sans text-muted-fg">
              {t("v2.traceability.node.detailPayableTotal")}
            </V2Text>
            <V2Text as="span" className="font-semibold text-warning">
              {payable !== null ? formatTraceAmount(payable) : "—"}
            </V2Text>
          </div>
        </div>
      </>
    );
  }

  if (node.docType === "INVOICE") {
    const desc = asText(metaMap.description) || node.title || "—";
    const prefix = meta.isInvoiceIn
      ? t("v2.traceability.node.supplierPrefix")
      : meta.isInvoiceOut
        ? t("v2.traceability.node.customerPrefix")
        : "";
    const invoicePartner = node.partnerName || "—";
    const counterText =
      prefix && node.partnerName
        ? `${prefix} ${invoicePartner}`
        : invoicePartner;
    return (
      <>
        <div className="flex items-center gap-1.5 text-xs text-foreground">
          <FileText className="h-3.5 w-3.5 shrink-0 text-muted-fg" />
          <V2TraceTooltip content={desc !== "—" ? desc : undefined}>
            <V2Text as="span" className="truncate font-medium">
              {desc}
            </V2Text>
          </V2TraceTooltip>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-fg">
          {getPartnerIcon(meta.isInvoiceIn, meta.isInvoiceOut)}
          <V2TraceTooltip
            content={counterText !== "—" ? counterText : undefined}
          >
            <V2Text as="span" className="truncate">
              {counterText}
            </V2Text>
          </V2TraceTooltip>
        </div>
        <CompactDateAmountRow
          dateText={formatTraceDate(node.date)}
          value={amountText}
          valueClassName={amountCls}
        />
      </>
    );
  }

  const partner = node.partnerName || node.title || "—";
  return (
    <>
      <div className="flex items-center gap-1.5 text-xs text-muted-fg">
        {getPartnerIcon(meta.isInvoiceIn, meta.isInvoiceOut)}
        <V2TraceTooltip content={partner !== "—" ? partner : undefined}>
          <V2Text as="span" className="line-clamp-1 truncate">
            {partner}
          </V2Text>
        </V2TraceTooltip>
      </div>
      <CompactDateAmountRow
        dateText={formatTraceDate(node.date)}
        value={amountText}
        valueClassName={amountCls}
      />
    </>
  );
}
