import type { GoodsReceiptKeys } from "./api/goodsReceiptKeys";
import { createGoodsReceiptKeys } from "./api/goodsReceiptKeys";
import type {
  ReceiptInvoiceApi,
  ReceiptInvoiceCandidate,
  ReceiptInvoiceTarget,
} from "./domain/receiptInvoice";
import type {
  ReceiptInvoiceOptions,
  ReceiptInvoiceProposal,
} from "./domain/receiptInvoiceDocument";

/** Dữ liệu mẫu cho test và story của phần hóa đơn phiếu nhập */
export const receiptInvoiceKeysFixture: GoodsReceiptKeys =
  createGoodsReceiptKeys(["fixture-receipts"]);

export const receiptInvoiceTargetFixture: ReceiptInvoiceTarget = {
  id: "x1",
  label: "0001 · PT-1 · Lọc dầu",
};

export const receiptCandidateFixture = (
  over: Partial<ReceiptInvoiceCandidate> = {},
): ReceiptInvoiceCandidate => ({
  linkId: "k1",
  receiptLineId: "l1",
  documentId: "i1",
  documentNo: "0001",
  documentDate: "2026-12-25",
  supplierName: "Công ty phụ tùng A",
  branchName: null,
  itemCode: "PT-1",
  itemName: "Lọc dầu",
  unit: "Cái",
  qty: 10,
  openQty: 10,
  matchedQty: 0,
  unitPrice: 52000,
  priceDiff: 0.04,
  sameSupplier: true,
  ...over,
});

/** Hai hóa đơn, cái đứng đầu hợp cả hai món */
export const receiptInvoiceOptionsFixture: ReceiptInvoiceOptions = {
  openLines: 2,
  openAmount: 1500000,
  supplierName: "Công ty phụ tùng A",
  items: [
    {
      invoiceId: "i1",
      invoiceNo: "0001",
      invoiceDate: "2026-12-25",
      supplierName: "Công ty phụ tùng A",
      amount: 1540000,
      matchedLines: 2,
      linkedToOrder: true,
      recommended: true,
    },
    {
      invoiceId: "i2",
      invoiceNo: "0002",
      invoiceDate: "2026-12-20",
      supplierName: "Công ty phụ tùng A",
      amount: 500000,
      matchedLines: 1,
      linkedToOrder: false,
      recommended: false,
    },
  ],
};

/** Món đầu xếp sẵn, món hai lệch giá 4% nên để kế toán chọn */
export const receiptProposalFixture: ReceiptInvoiceProposal = {
  invoiceId: "i1",
  invoiceNo: "0001",
  invoiceDate: "2026-12-25",
  supplierName: "Công ty phụ tùng A",
  lines: [
    {
      receiptLineId: "l1",
      itemCode: "PT-1",
      itemName: "Lọc dầu",
      unit: "Cái",
      openQty: 10,
      unitCost: 50000,
      invoiceItemId: "x1",
      qty: 10,
    },
    {
      receiptLineId: "l2",
      itemCode: "PT-2",
      itemName: "Má phanh",
      unit: "Bộ",
      openQty: 10,
      unitCost: 100000,
      invoiceItemId: null,
      qty: 0,
    },
  ],
  invoiceLines: [
    {
      invoiceItemId: "x1",
      name: "Lọc nhớt xe Vios",
      unit: "Cái",
      itemCode: "PT-1",
      openQty: 10,
      unitPrice: 50000,
    },
    {
      invoiceItemId: "x2",
      name: "Bố thắng trước",
      unit: "Bộ",
      itemCode: null,
      openQty: 10,
      unitPrice: 104000,
    },
  ],
};

export const createReceiptInvoiceApiFixture = (
  over: Partial<ReceiptInvoiceApi> = {},
): ReceiptInvoiceApi => ({
  pending: async () => ({ items: [], total: 0 }),
  candidates: async () => ({
    openQty: 10,
    items: [
      receiptCandidateFixture(),
      receiptCandidateFixture({
        linkId: "k2",
        documentNo: "0002",
        unitPrice: 50000,
        priceDiff: 0,
        sameSupplier: false,
      }),
    ],
    openOrders: [],
  }),
  matchedReceipts: async () => [],
  invoicesOfReceipt: async () => receiptInvoiceOptionsFixture,
  proposal: async () => receiptProposalFixture,
  matchInvoice: async () => undefined,
  removeInvoice: async () => undefined,
  match: async () => undefined,
  removeMatch: async () => undefined,
  confirmNoInvoice: async () => undefined,
  revertNoInvoice: async () => undefined,
  ...over,
});
