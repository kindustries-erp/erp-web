import * as React from "react";
import {
  DrawerSection,
  V2Button,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction } from "@/v2/shared/types";
import type { GoodsReceiptFormLine } from "../../../domain/goodsReceiptLine";
import { receiptLineInvoiceStatus } from "../../../domain/receiptInvoice";
import {
  groupReceiptInvoices,
  linesOutsideInvoices,
  type ReceiptInvoiceReceipt,
} from "../../../domain/receiptInvoiceDocument";
import type {
  GoodsReceiptInvoiceMatching,
  GoodsReceiptModuleConfig,
} from "../../../goodsReceipts.config.type";
import { ReceiptInvoiceStatusBadge } from "../../molecules/receipt-invoice-status-badge";
import {
  ReceiptInvoiceActions,
  type ReceiptInvoiceAction,
} from "../receipt-invoice-actions";
import { ReceiptInvoiceGroupRow } from "./ReceiptInvoiceGroupRow";

const P = "v2.receiptInvoices";
const num = (value: unknown) => Number(value ?? 0).toLocaleString("vi-VN");

export interface GoodsReceiptInvoicesProps {
  keys: GoodsReceiptModuleConfig["keys"];
  matching: GoodsReceiptInvoiceMatching;
  receipt: ReceiptInvoiceReceipt;
  lines: GoodsReceiptFormLine[];
}

/** Hóa đơn của phiếu đã nhập kho, gộp theo hóa đơn; bên dưới là các món còn thiếu hoặc không có hóa đơn */
export function GoodsReceiptInvoices({
  keys,
  matching,
  receipt,
  lines,
}: GoodsReceiptInvoicesProps) {
  const { t } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: matching.permissionCollection,
    action: V2ErpAction.UPDATE,
  });
  const [action, setAction] = React.useState<ReceiptInvoiceAction | null>(null);
  const saved = lines.filter((line) => line.id);
  const pendingIds = saved
    .filter((line) => receiptLineInvoiceStatus(line) === "PENDING")
    .map((line) => line.id!);
  if (!saved.length) return null;

  return (
    <DrawerSection
      title={t(`${P}.title`, "Hóa đơn của phiếu")}
      collapsible={false}
    >
      <V2Stack gap="xs" data-testid="goods-receipt-invoices">
        {canUpdate && pendingIds.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-1">
            <V2Button
              size="sm"
              onClick={() => setAction({ type: "pickInvoice", receipt })}
            >
              {t(`${P}.document.title`, "Chọn hóa đơn")}
            </V2Button>
            <V2Button
              variant="outline"
              size="sm"
              onClick={() =>
                setAction({ type: "confirmNoInvoice", lineIds: pendingIds })
              }
            >
              {t(`${P}.actions.noInvoice`, "Chốt không có hóa đơn")}
            </V2Button>
          </div>
        )}
        {groupReceiptInvoices(saved).map((group) => (
          <ReceiptInvoiceGroupRow
            key={group.invoiceId}
            group={group}
            lineCount={saved.length}
            onRemove={
              canUpdate
                ? () =>
                    setAction({
                      type: "removeInvoice",
                      receiptId: receipt.id,
                      invoiceId: group.invoiceId,
                    })
                : undefined
            }
          />
        ))}
        {linesOutsideInvoices(saved).map((line) => {
          const status = receiptLineInvoiceStatus(line);
          const covered = line.matchedQty ?? 0;
          return (
            <div key={line.id} className="flex flex-wrap items-center gap-2">
              <ReceiptInvoiceStatusBadge status={status} size="sm" />
              <V2Text as="span" variant="body-sm">
                {`${line.itemName || line.itemCode} (${num(line.qtyReceived)} ${line.unit}`
                  .trim()
                  .concat(")")}
              </V2Text>
              {status === "PENDING" && covered > 0 && (
                <V2Text as="span" variant="body-sm" className="text-muted-fg">
                  {`${t(`${P}.progress`, "đã có")} ${num(covered)}/${num(line.qtyReceived)}`}
                </V2Text>
              )}
              {canUpdate && (line.noInvoiceQty ?? 0) > 0 && (
                <V2Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  aria-label={`${t(`${P}.actions.revert`, "Chờ lại hóa đơn")} ${line.itemCode || line.itemName}`}
                  onClick={() =>
                    setAction({ type: "revertNoInvoice", lineIds: [line.id!] })
                  }
                >
                  {t(`${P}.actions.revert`, "Chờ lại hóa đơn")}
                </V2Button>
              )}
            </div>
          );
        })}
      </V2Stack>
      <ReceiptInvoiceActions
        keys={keys}
        matching={matching}
        action={action}
        onAction={setAction}
      />
    </DrawerSection>
  );
}
