import * as React from "react";
import type { GoodsReceiptKeys } from "../../../api/goodsReceiptKeys";
import {
  useReceiptInvoiceOptionsQuery,
  useReceiptInvoiceProposalQuery,
} from "../../../api/queries/useReceiptInvoiceQueries";
import type { ReceiptInvoiceApi } from "../../../domain/receiptInvoice";
import {
  proposalChoices,
  proposalError,
  toDocumentInputs,
  type ProposalChoice,
  type ProposalChoices,
  type ReceiptInvoiceReceipt,
} from "../../../domain/receiptInvoiceDocument";

/** Hai bước của cửa sổ: chọn hóa đơn (`invoiceId` trống), rồi xem lại từng món */
export function useReceiptInvoiceDocumentModal({
  api,
  keys,
  receipt,
}: {
  api: ReceiptInvoiceApi;
  keys: GoodsReceiptKeys;
  receipt: ReceiptInvoiceReceipt | null;
}) {
  const [search, setSearch] = React.useState("");
  const [picked, setPicked] = React.useState<string | null>(null);
  const [invoiceId, setInvoiceId] = React.useState<string | null>(null);
  const [edits, setEdits] = React.useState<ProposalChoices>({});
  const receiptId = receipt?.id ?? null;
  React.useEffect(() => {
    setSearch("");
    setPicked(null);
    setInvoiceId(null);
    setEdits({});
  }, [receiptId]);

  const options = useReceiptInvoiceOptionsQuery({
    api,
    keys,
    receiptId,
    search,
  });
  const proposal = useReceiptInvoiceProposalQuery({
    api,
    keys,
    receiptId,
    invoiceId,
  });
  const items = options.data?.items ?? [];
  // Chưa bấm chọn thì lấy hóa đơn phù hợp nhất; hóa đơn đã chọn mà bị lọc mất thì coi như chưa chọn
  const selected =
    items.find((row) => row.invoiceId === picked)?.invoiceId ??
    items.find((row) => row.recommended)?.invoiceId ??
    null;
  const choices = proposalChoices(proposal.data, edits);

  return {
    search,
    setSearch,
    options,
    selected,
    select: setPicked,
    reviewing: invoiceId !== null,
    invoiceId,
    next: () => {
      setEdits({});
      setInvoiceId(selected);
    },
    back: () => setInvoiceId(null),
    proposal,
    choices,
    choose: (receiptLineId: string, choice: ProposalChoice) =>
      setEdits((current) => ({ ...current, [receiptLineId]: choice })),
    error: proposalError(proposal.data, choices),
    inputs: () => toDocumentInputs(choices),
  };
}
