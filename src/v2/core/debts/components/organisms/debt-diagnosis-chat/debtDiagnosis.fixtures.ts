import type {
  DebtDiagnosisAnswer,
  DebtDiagnosisBankLine,
} from "../../../domain/types/debtDiagnosis.types";

export const diagnosisLine = (
  over: Partial<DebtDiagnosisBankLine> = {},
): DebtDiagnosisBankLine => ({
  id: "l1",
  code: "BNK-1",
  sourceType: "BANK",
  bankAccountId: "acc-2",
  date: "2026-11-27",
  amount: 5_000_000,
  available: 5_000_000,
  senderName: "KHACH MAU A",
  description: "30A12345 dat coc",
  signals: ["PLATE", "NAME"],
  strength: "STRONG",
  usedByCaseCodes: [],
  receiptCodes: [],
  confirmation: null,
  ...over,
});

export const diagnosisAnswer = (
  line: DebtDiagnosisBankLine = diagnosisLine(),
): Extract<DebtDiagnosisAnswer, { type: "DIAGNOSIS" }> => ({
  type: "DIAGNOSIS",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
  outstanding: 5_148_700,
  omittedCases: 0,
  coverage: { bankTo: "2026-12-17", cashTo: "2026-10-23" },
  cases: [
    {
      caseId: "c1",
      caseCode: "PDV-0001",
      licensePlate: "30A12345",
      customerName: "Khách mẫu A",
      insurerName: null,
      completedDate: "2026-11-20",
      total: 8_648_700,
      outstanding: 5_148_700,
      invoice: {
        status: "OK",
        expected: 8_648_700,
        actual: 8_648_700,
        difference: 0,
        items: [
          { id: "i1", source: "V2", invoiceNo: "1966", total: 8_648_700 },
        ],
      },
      ledgerDifference: 0,
      parties: [
        {
          party: "CUSTOMER",
          expected: 8_648_700,
          paid: 3_500_000,
          outstanding: 5_148_700,
          verdict: "MONEY_FOUND_LESS",
          foundAmount: 5_000_000,
          difference: 148_700,
          receipts: [
            {
              id: "r1",
              code: "PT-0001",
              date: "2026-10-20",
              amount: 3_500_000,
              method: "Chuyển khoản",
              unallocated: 0,
              evidence: "NONE",
              bankLine: null,
            },
          ],
          candidates: [line],
        },
      ],
    },
  ],
});
