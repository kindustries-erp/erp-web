import { describe, expect, it } from "vitest";
import { reconcileGarageCase } from "./garageReconciliation.helper";
import {
  reconciliationItemLabel,
  reconciliationRowAction,
  reconciliationStatusLabel,
} from "./garageReconciliation.labels";
import {
  ALL_ALLOWED,
  caseSettlement,
  insurerLine,
  otherVoucher,
  settlementLine,
  settlementVoucher,
} from "./mocks/garageCaseSettlement.fixture";

const t = (key: string) => key.split(".").slice(-2).join(".");
const rowsOf = (patch: Parameters<typeof caseSettlement>[0]) =>
  reconcileGarageCase(caseSettlement(patch)).groups.flatMap((g) => g.rows);

describe("reconciliationItemLabel", () => {
  it("mỗi loại khoản một tên hạng mục; hoa hồng không lấy tên người", () => {
    const rows = rowsOf({
      lines: [
        ...caseSettlement().lines,
        settlementLine({
          debtId: "d-com",
          direction: "PAYABLE",
          kind: "COMMISSION",
          partyType: "COMMISSION_BROKER",
          partyName: "Quản trị hệ thống",
          waitingInvoices: [],
        }),
      ],
      otherVouchers: [
        otherVoucher({ content: "4. HHBH" }),
        otherVoucher({ id: "n", content: null }),
        otherVoucher({
          id: "p",
          content: "1. KH thanh toán",
          amount: 100_000,
          otherAmount: 100_000,
          otherNote: "Phí gửi xe",
        }),
      ],
    });
    expect(rows.map((r) => reconciliationItemLabel(r, t))).toEqual([
      "item.CUSTOMER",
      "item.INSURER",
      "Thợ B",
      "item.STOCK",
      "party.COMMISSION_BROKER",
      "4. HHBH",
      "item.OTHER_PAYMENT",
      "Phí gửi xe",
    ]);
  });
});

describe("reconciliationStatusLabel", () => {
  it("gộp các chỗ thiếu vào một nhãn", () => {
    const [unpaid, both] = rowsOf({
      lines: [
        settlementLine({ waitingInvoices: [] }),
        insurerLine({ invoices: [], missingInvoice: 10_000_000 }),
      ],
    });
    const words: Record<string, string> = {
      "UNPAID.RECEIVABLE": "Chưa thu",
      "status.NO_INVOICE": "Thiếu hóa đơn",
      "status.NO_STATEMENT_INVOICE": "Thiếu sao kê, hóa đơn",
    };
    const vi = (key: string) => words[t(key)];
    expect(reconciliationStatusLabel(unpaid, vi)).toEqual({
      text: "Chưa thu, thiếu hóa đơn",
      variant: "warning",
    });
    expect(reconciliationStatusLabel(both, vi).text).toBe(
      "Thiếu sao kê, hóa đơn",
    );
  });
});

describe("reconciliationRowAction", () => {
  it("trả một phần: nút thu ở dòng còn nợ; bổ sung ở dòng đầu tiên còn thiếu", () => {
    const actions = (patch: Parameters<typeof caseSettlement>[0]) =>
      rowsOf(patch).map((r) => reconciliationRowAction(r, ALL_ALLOWED));
    const paid = settlementVoucher({ amount: 1_500_000 });
    expect(
      actions({
        lines: [
          settlementLine({
            vouchers: [paid],
            settledAmount: 1_500_000,
            outstanding: 2_000_000,
          }),
        ],
      }),
    ).toEqual([null, "PAY"]);
    expect(
      actions({
        lines: [
          insurerLine({
            vouchers: [
              settlementVoucher({ amount: 4_000_000, needsStatement: false }),
              settlementVoucher({ id: "v2", amount: 6_000_000 }),
            ],
          }),
        ],
      }),
    ).toEqual([null, "COMPLETE"]);
  });
});
