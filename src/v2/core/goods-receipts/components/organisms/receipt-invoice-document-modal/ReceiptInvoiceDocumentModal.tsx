import { V2Button, V2LinkSelectionModal, V2Text } from "@/v2/shared/components";
import { V2DrawerLayerProvider } from "@/v2/shared/context/V2DrawerLayerContext";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GoodsReceiptKeys } from "../../../api/goodsReceiptKeys";
import {
  formatReceiptDay,
  type ReceiptInvoiceApi,
} from "../../../domain/receiptInvoice";
import {
  newNameCount,
  type ReceiptInvoiceDocumentInput,
  type ReceiptInvoiceReceipt,
} from "../../../domain/receiptInvoiceDocument";
import { useReceiptInvoiceDocumentModal } from "./ReceiptInvoiceDocumentModal.hook";
import { ReceiptInvoiceOptionList } from "./ReceiptInvoiceOptionList";
import { ReceiptInvoiceProposalTable } from "./ReceiptInvoiceProposalTable";
import "../../../receiptInvoices.locale";

const P = "v2.receiptInvoices.document";
/** Khớp với `z-[700]` của cửa sổ */
const LAYER = 700;

export interface ReceiptInvoiceDocumentModalProps {
  api: ReceiptInvoiceApi;
  keys: GoodsReceiptKeys;
  /** Phiếu đang chọn hóa đơn; null là đóng */
  receipt: ReceiptInvoiceReceipt | null;
  saving?: boolean;
  onSubmit: (invoiceId: string, items: ReceiptInvoiceDocumentInput[]) => void;
  onClose: () => void;
}

/** Cửa sổ chọn một hóa đơn cho cả phiếu nhập: chọn hóa đơn, xem lại từng món đã xếp sẵn, rồi khớp */
export function ReceiptInvoiceDocumentModal({
  api,
  keys,
  receipt,
  saving = false,
  onSubmit,
  onClose,
}: ReceiptInvoiceDocumentModalProps) {
  const { t } = useV2Translation();
  const state = useReceiptInvoiceDocumentModal({ api, keys, receipt });
  const { options, proposal, reviewing, error } = state;
  const invoice = proposal.data;
  const learned = newNameCount(invoice, state.choices);
  const failed = reviewing ? proposal.isError : options.isError;

  return (
    <V2LinkSelectionModal
      open={Boolean(receipt)}
      onClose={onClose}
      title={
        reviewing
          ? `${t("v2.receiptInvoices.invoice", "Hóa đơn")} ${invoice?.invoiceNo ?? ""}`
          : `${t(`${P}.title`, "Chọn hóa đơn")} · ${receipt?.label ?? ""}`
      }
      description={t(`${P}.${reviewing ? "reviewHint" : "pickHint"}`)}
      size="2xl"
      className="z-[700]"
      overlayClassName="z-[699]"
      footerActions={
        reviewing ? (
          <>
            <V2Button variant="outline" disabled={saving} onClick={state.back}>
              {t(`${P}.back`, "Quay lại")}
            </V2Button>
            <V2Button
              disabled={Boolean(error) || saving}
              isLoading={saving}
              onClick={() => onSubmit(state.invoiceId!, state.inputs())}
            >
              {t("v2.receiptInvoices.pick.submit", "Khớp")}
            </V2Button>
          </>
        ) : (
          <V2Button disabled={!state.selected} onClick={state.next}>
            {t(`${P}.next`, "Xem từng món")}
          </V2Button>
        )
      }
    >
      {failed && (
        <V2Text variant="body-sm" role="alert" className="text-destructive">
          {t("v2.receiptInvoices.loadError")}
        </V2Text>
      )}
      {!reviewing && !failed && (
        <ReceiptInvoiceOptionList
          data={options.data}
          loading={options.isFetching}
          search={state.search}
          onSearch={state.setSearch}
          value={state.selected}
          onChange={state.select}
        />
      )}
      {reviewing && !failed && (
        <>
          {invoice && (
            <V2Text variant="body-sm" className="font-medium">
              {[
                receipt?.label,
                invoice.supplierName,
                formatReceiptDay(invoice.invoiceDate),
              ]
                .filter(Boolean)
                .join(" · ")}
            </V2Text>
          )}
          {/* Danh sách chọn mở ra <body>, phải nằm trên lớp của cửa sổ này */}
          <V2DrawerLayerProvider zIndex={LAYER}>
            <ReceiptInvoiceProposalTable
              proposal={invoice}
              choices={state.choices}
              onChoose={state.choose}
              emptyLabel={
                proposal.isPending
                  ? t("v2.common.loading", "Đang tải...")
                  : t(`${P}.nothingWaiting`)
              }
            />
          </V2DrawerLayerProvider>
          {error && error !== "EMPTY" && (
            <V2Text variant="body-sm" role="alert" className="text-destructive">
              {t(`${P}.${error}`)}
            </V2Text>
          )}
          {!error && learned > 0 && (
            <V2Text variant="body-sm" className="text-muted-fg">
              {t(`${P}.learn`).replace("{{count}}", String(learned))}
            </V2Text>
          )}
        </>
      )}
    </V2LinkSelectionModal>
  );
}
