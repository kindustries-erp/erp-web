import type { GoodsReceiptFormLine } from "./goodsReceiptLine";
import { receiptLineInvoiceStatus } from "./receiptInvoice";

const EPS = 0.0005;
const round = (value: number) => Math.round(value * 1000) / 1000;

/** Phiếu nhập đang được chọn hóa đơn, kèm số phiếu hiện trên cửa sổ */
export interface ReceiptInvoiceReceipt {
  id: string;
  label: string;
}

/** Một hóa đơn chọn được cho phiếu nhập */
export interface ReceiptInvoiceOption {
  invoiceId: string;
  invoiceNo: string;
  invoiceDate: string;
  supplierName: string | null;
  /** Tiền hàng trước thuế */
  amount: number;
  /** Số món của phiếu xếp được với hóa đơn */
  matchedLines: number;
  /** Hóa đơn đã gắn ở đơn mua của phiếu */
  linkedToOrder: boolean;
  recommended: boolean;
}

export interface ReceiptInvoiceOptions {
  openLines: number;
  openAmount: number;
  supplierName: string | null;
  items: ReceiptInvoiceOption[];
}

/** Một món đang chờ hóa đơn, kèm dòng hóa đơn API xếp sẵn */
export interface ReceiptProposalLine {
  receiptLineId: string;
  itemCode: string;
  itemName: string;
  unit: string | null;
  openQty: number;
  unitCost: number;
  invoiceItemId: string | null;
  qty: number;
}

export interface ReceiptProposalInvoiceLine {
  invoiceItemId: string;
  name: string | null;
  unit: string | null;
  /** null là chưa gắn mã: khớp xong thì gắn mã của món và nhớ tên */
  itemCode: string | null;
  openQty: number;
  unitPrice: number;
}

export interface ReceiptInvoiceProposal {
  invoiceId: string;
  invoiceNo: string;
  invoiceDate: string;
  supplierName: string | null;
  lines: ReceiptProposalLine[];
  invoiceLines: ReceiptProposalInvoiceLine[];
}

/** Một món khớp với một dòng hóa đơn; `qty` là số khớp thêm */
export interface ReceiptInvoiceDocumentInput {
  receiptLineId: string;
  invoiceItemId: string;
  qty: number;
}

export interface ProposalChoice {
  invoiceItemId: string | null;
  qty: number;
}
/** Lựa chọn của từng món, khóa là id dòng phiếu nhập */
export type ProposalChoices = Record<string, ProposalChoice>;

const sameCode = (a: string, b: string) => a.toUpperCase() === b.toUpperCase();

/** Lựa chọn đang có: phần API xếp sẵn, đè bằng phần kế toán đã sửa */
export const proposalChoices = (
  proposal: ReceiptInvoiceProposal | undefined,
  edits: ProposalChoices,
): ProposalChoices =>
  Object.fromEntries(
    (proposal?.lines ?? []).map((line) => [
      line.receiptLineId,
      edits[line.receiptLineId] ?? {
        invoiceItemId: line.invoiceItemId,
        qty: line.qty,
      },
    ]),
  );

/** Dòng hóa đơn chọn được cho một món: còn số lượng, chưa gắn mã hoặc gắn đúng mã của món */
export const invoiceLinesFor = (
  line: ReceiptProposalLine,
  invoiceLines: readonly ReceiptProposalInvoiceLine[],
) =>
  invoiceLines.filter(
    (row) =>
      row.openQty > EPS &&
      (!row.itemCode || sameCode(row.itemCode, line.itemCode)),
  );

/** Chọn một dòng hóa đơn cho món: điền sẵn phần còn khớp được sau khi trừ các món khác */
export function chooseInvoiceLine(
  line: ReceiptProposalLine,
  invoiceLine: ReceiptProposalInvoiceLine | undefined,
  choices: ProposalChoices,
): ProposalChoice {
  if (!invoiceLine) return { invoiceItemId: null, qty: 0 };
  const used = Object.entries(choices)
    .filter(
      ([id, choice]) =>
        id !== line.receiptLineId &&
        choice.invoiceItemId === invoiceLine.invoiceItemId,
    )
    .reduce((sum, [, choice]) => sum + choice.qty, 0);
  return {
    invoiceItemId: invoiceLine.invoiceItemId,
    qty: Math.max(0, round(Math.min(line.openQty, invoiceLine.openQty - used))),
  };
}

/** Đơn giá hóa đơn lệch so với phiếu nhập; 0.04 là cao hơn 4% */
export const proposalPriceDiff = (
  line: ReceiptProposalLine,
  invoiceLine: ReceiptProposalInvoiceLine | undefined,
): number | null =>
  invoiceLine && line.unitCost > 0
    ? invoiceLine.unitPrice / line.unitCost - 1
    : null;

/** Nội dung gửi API: chỉ các món đã chọn dòng hóa đơn */
export const toDocumentInputs = (
  choices: ProposalChoices,
): ReceiptInvoiceDocumentInput[] =>
  Object.entries(choices).flatMap(([receiptLineId, choice]) =>
    choice.invoiceItemId
      ? [
          {
            receiptLineId,
            invoiceItemId: choice.invoiceItemId,
            qty: round(choice.qty),
          },
        ]
      : [],
  );

export type ProposalError =
  | "EMPTY"
  | "NO_QTY"
  | "OVER_RECEIPT"
  | "OVER_INVOICE"
  | "TWO_CODES";

/** Lỗi của lựa chọn hiện tại; null là gửi được */
export function proposalError(
  proposal: ReceiptInvoiceProposal | undefined,
  choices: ProposalChoices,
): ProposalError | null {
  const inputs = toDocumentInputs(choices);
  if (!proposal || !inputs.length) return "EMPTY";
  if (inputs.some((row) => !(row.qty > 0))) return "NO_QTY";
  const lines = new Map(proposal.lines.map((l) => [l.receiptLineId, l]));
  if (
    inputs.some(
      (row) => row.qty > (lines.get(row.receiptLineId)?.openQty ?? 0) + EPS,
    )
  )
    return "OVER_RECEIPT";
  for (const invoiceLine of proposal.invoiceLines) {
    const own = inputs.filter(
      (row) => row.invoiceItemId === invoiceLine.invoiceItemId,
    );
    const total = own.reduce((sum, row) => sum + row.qty, 0);
    if (total > invoiceLine.openQty + EPS) return "OVER_INVOICE";
    const codes = new Set(
      own.map((row) => lines.get(row.receiptLineId)?.itemCode.toUpperCase()),
    );
    // Một tên trên hóa đơn chỉ gắn được một mã hàng
    if (codes.size > 1) return "TWO_CODES";
  }
  return null;
}

/** Số tên hàng mới sẽ được nhớ sau khi khớp */
export const newNameCount = (
  proposal: ReceiptInvoiceProposal | undefined,
  choices: ProposalChoices,
): number => {
  const chosen = new Set(
    toDocumentInputs(choices).map((row) => row.invoiceItemId),
  );
  return (proposal?.invoiceLines ?? []).filter(
    (row) => !row.itemCode && chosen.has(row.invoiceItemId),
  ).length;
};

/** Một hóa đơn trên phiếu, gộp từ các món đã khớp với nó */
export interface ReceiptInvoiceGroup {
  invoiceId: string;
  invoiceNo: string;
  invoiceDate: string;
  sellerName: string | null;
  items: { lineId: string; name: string; qty: number; unit: string }[];
  /** Giá trị theo giá nhập của phần đã khớp */
  amount: number;
  /** Mọi cặp đều do phần mềm tự khớp */
  auto: boolean;
}

export function groupReceiptInvoices(
  lines: readonly GoodsReceiptFormLine[],
): ReceiptInvoiceGroup[] {
  const groups = new Map<string, ReceiptInvoiceGroup>();
  for (const line of lines)
    for (const match of line.matchedInvoices ?? []) {
      const group = groups.get(match.invoiceId) ?? {
        invoiceId: match.invoiceId,
        invoiceNo: match.invoiceNo,
        invoiceDate: match.invoiceDate,
        sellerName: match.sellerName ?? null,
        items: [],
        amount: 0,
        auto: true,
      };
      const same = group.items.find((item) => item.lineId === line.id);
      if (same) same.qty = round(same.qty + match.qty);
      else
        group.items.push({
          lineId: line.id ?? "",
          name: line.itemName || line.itemCode,
          qty: match.qty,
          unit: line.unit,
        });
      group.amount += match.qty * Number(line.unitCost || 0);
      group.auto &&= match.matchedBy === "AUTO";
      groups.set(match.invoiceId, group);
    }
  return [...groups.values()];
}

/** Món chưa nằm trọn trong hóa đơn nào ở trên: đang chờ, không có hóa đơn, hoặc được hóa đơn thay thế bù */
export const linesOutsideInvoices = (lines: readonly GoodsReceiptFormLine[]) =>
  lines.filter(
    (line) =>
      receiptLineInvoiceStatus(line) !== "INVOICED" ||
      !line.matchedInvoices?.length,
  );
