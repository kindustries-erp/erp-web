import type {
  CashflowImportPreview,
  CashflowImportPreviewRow,
} from "../../../api/dtos/cashflowImport.dto";

const row = (
  o: Partial<CashflowImportPreviewRow>,
): CashflowImportPreviewRow => ({
  key: "REF_1",
  fileIndex: 0,
  rowNumber: 2,
  status: "NEW",
  transactedAt: "2026-12-01T02:15:00.000Z",
  transDate: "2026-12-01",
  referenceNumber: "FT1",
  debitAmount: 0,
  creditAmount: 5_000_000,
  balance: 15_000_000,
  description: "CTY A thanh toan",
  correspondentName: "CTY A",
  countsInClosing: true,
  changes: [],
  suspectOf: null,
  ...o,
});

/** Một lần kiểm tra có đủ bốn trạng thái dòng; số dư khớp khi bỏ dòng nghi trùng. */
export const previewFixture = (
  o: Partial<CashflowImportPreview> = {},
): CashflowImportPreview => ({
  files: [{ fileName: "sao-ke.xlsx", format: "TEMPLATE", rowCount: 4 }],
  rows: [
    row({}),
    row({
      key: "REF_2",
      rowNumber: 3,
      status: "UPDATE",
      description: "Doi dien giai",
      changes: [
        { field: "creditAmount", from: "100.0000", to: "120.00" },
        { field: "description", from: "Cu", to: "Doi dien giai" },
      ],
    }),
    row({
      key: "REF_3",
      rowNumber: 4,
      status: "SUSPECT",
      creditAmount: 700_000,
      description: "Thu tien mat",
      suspectOf: { voucherCode: "BNK-9", source: "MANUAL", description: null },
    }),
    row({
      key: "REF_4",
      rowNumber: 5,
      status: "DUPLICATE",
      description: "Da co",
    }),
  ],
  issues: [],
  summary: {
    newCount: 1,
    updateCount: 1,
    duplicateCount: 1,
    suspectCount: 1,
    emptyCount: 0,
    errorCount: 0,
    newCredit: 5_000_000,
    newDebit: 0,
  },
  balanceCheck: {
    breaks: [],
    fileClosing: 15_000_000,
    closingAt: "2026-12-01T09:00:00.000Z",
    computedClosing: 15_000_000,
  },
  gapsAfter: { status: "COMPLETE", gaps: [] },
  ...o,
});
