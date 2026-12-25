import { V2ConfirmModal } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GoodsReceiptKeys } from "../../../api/goodsReceiptKeys";
import {
  useReceiptInvoiceMutation,
  type ReceiptInvoiceCommand,
} from "../../../api/mutations/useReceiptInvoiceMutation";
import {
  useInvoiceMatchedReceiptsQuery,
  useReceiptInvoiceCandidatesQuery,
} from "../../../api/queries/useReceiptInvoiceQueries";
import type { ReceiptInvoiceTarget } from "../../../domain/receiptInvoice";
import type { ReceiptInvoiceReceipt } from "../../../domain/receiptInvoiceDocument";
import type { GoodsReceiptInvoiceMatching } from "../../../goodsReceipts.config.type";
import { ReceiptInvoiceDocumentModal } from "../receipt-invoice-document-modal";
import { ReceiptInvoiceMatchModal } from "./ReceiptInvoiceMatchModal";
import "../../../receiptInvoices.locale";

const P = "v2.receiptInvoices";

/** Việc đang mở: chọn phiếu nhập cho dòng hóa đơn, chọn hóa đơn cho phiếu nhập, hoặc một lệnh chờ xác nhận */
export type ReceiptInvoiceAction =
  | { type: "pick"; target: ReceiptInvoiceTarget }
  | { type: "pickInvoice"; receipt: ReceiptInvoiceReceipt }
  | Exclude<ReceiptInvoiceCommand, { type: "match" | "matchInvoice" }>;

const CONFIRM_KEY = {
  removeMatch: "remove",
  removeInvoice: "remove",
  confirmNoInvoice: "noInvoice",
  revertNoInvoice: "revert",
} as const;

export interface ReceiptInvoiceActionsProps {
  keys: GoodsReceiptKeys;
  matching: GoodsReceiptInvoiceMatching;
  action: ReceiptInvoiceAction | null;
  onAction: (action: ReceiptInvoiceAction | null) => void;
  onDone?: (command: ReceiptInvoiceCommand) => void;
}

/** Cửa sổ chọn chứng từ và hộp xác nhận của phần hóa đơn phiếu nhập, dùng chung cho phiếu và hai bảng chờ */
export function ReceiptInvoiceActions({
  keys,
  matching,
  action,
  onAction,
  onDone,
}: ReceiptInvoiceActionsProps) {
  const { t } = useV2Translation();
  const { api, relatedKeys } = matching;
  const target = action?.type === "pick" ? action.target : null;
  const receipt = action?.type === "pickInvoice" ? action.receipt : null;
  const command =
    action && action.type !== "pick" && action.type !== "pickInvoice"
      ? action
      : null;
  const candidates = useReceiptInvoiceCandidatesQuery({ api, keys, target });
  const matched = useInvoiceMatchedReceiptsQuery({ api, keys, target });
  const mutation = useReceiptInvoiceMutation({
    api,
    keys,
    relatedKeys,
    t,
    onDone: (done) => {
      onAction(null);
      onDone?.(done);
    },
  });
  const key = CONFIRM_KEY[command?.type ?? "confirmNoInvoice"];
  const count = command && "lineIds" in command ? command.lineIds.length : 1;

  return (
    <>
      <ReceiptInvoiceMatchModal
        target={target}
        data={candidates.data}
        loading={candidates.isFetching}
        saving={mutation.isPending}
        matched={matched.data}
        onSubmit={(items) => mutation.mutate({ type: "match", items })}
        onRemove={(matchId) => onAction({ type: "removeMatch", matchId })}
        onReceiveOrder={matching.onReceiveOrder}
        onClose={() => onAction(null)}
      />
      <ReceiptInvoiceDocumentModal
        api={api}
        keys={keys}
        receipt={receipt}
        saving={mutation.isPending}
        onSubmit={(invoiceId, items) =>
          mutation.mutate({
            type: "matchInvoice",
            receiptId: receipt!.id,
            invoiceId,
            items,
          })
        }
        onClose={() => onAction(null)}
      />
      <V2ConfirmModal
        open={Boolean(command)}
        variant={key === "revert" ? "primary" : "danger"}
        title={t(`${P}.confirm.${key}Title`)}
        message={t(`${P}.confirm.${key}Message`).replace(
          "{{count}}",
          String(count),
        )}
        confirmLabel={t(`${P}.actions.${key}`)}
        cancelLabel={t("v2.common.cancel", "Hủy")}
        isLoading={mutation.isPending}
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={() => {
          if (command) mutation.mutate(command);
        }}
        onCancel={() => onAction(null)}
        onOpenChange={(open) => !open && onAction(null)}
      />
    </>
  );
}
