import { describe, expect, it } from "vitest";
import {
  bankStatement,
  caseSettlement,
  insurerLine,
  otherVoucher,
  settlementLine,
  settlementVoucher,
  unnettedLine,
} from "./mocks/garageCaseSettlement.fixture";
import { reconcileGarageCase } from "./garageReconciliation.helper";
import type { GarageCaseSettlementState } from "./garageCaseSettlement.type";

const M = 1_000_000;
/** Mỗi dòng thành "nhóm | phiếu | sao kê | hóa đơn số tiền | tiền | tình trạng". */
const read = (patch: Partial<GarageCaseSettlementState>) =>
  reconcileGarageCase(caseSettlement(patch)).groups.flatMap((g) =>
    g.rows.map((r) =>
      [
        g.key,
        r.voucher?.code ?? "-",
        r.voucher?.statement?.code ?? "-",
        r.invoices
          .map((i) => `${i.code} ${i.amount / M}${i.inCase ? "" : " ngoài"}`)
          .join(", ") || "-",
        r.amount === null ? "-" : r.amount / M,
        r.statuses.join("+"),
      ].join(" | "),
    ),
  );
const netted = (id: string, amount: number, inCase = true) => ({
  id,
  code: `HD-${id}`,
  amount,
  inCase,
});
const allocation = (id: string, amount: number) => ({
  id: `a-${id}`,
  invoiceId: id,
  code: `HD-${id}`,
  issueDate: null,
  partnerName: null,
  totalAmount: amount,
  amount,
  blockedReason: null,
});
const receipt = (patch: Parameters<typeof otherVoucher>[0] = {}) =>
  otherVoucher({
    id: "r1",
    code: "PT-1",
    voucherType: "RECEIPT",
    payerType: "KH",
    isCash: false,
    statement: bankStatement("BNK-1"),
    amount: 0.5 * M,
    ...patch,
  });
const reference = (
  patch: Partial<NonNullable<GarageCaseSettlementState["reference"]>> = {},
) => ({
  customer: 0.5 * M,
  insurer: 2 * M,
  issuesInvoice: true,
  invoices: [],
  ...patch,
});

describe("reconcileGarageCase: khoản nợ", () => {
  it("chưa thu, thiếu sao kê, chưa có hóa đơn, theo dõi ở đơn mua", () => {
    expect(read({})).toEqual([
      "d-cus | - | - | C26T-101 3.5 | 3.5 | UNPAID+NOT_NETTED",
      "d-ins | PT-0012 | - | C26T-102 10 | 10 | NO_STATEMENT",
      "d-sup | - | - | - | 2 | UNPAID+NO_INVOICE",
      "d-stock | - | - | - | 1.2 | STOCK",
    ]);
  });

  it("một hóa đơn thu dở: phần đã thu khớp, phần còn lại là dòng chưa thu", () => {
    const line = settlementLine({
      originalAmount: 5 * M,
      settledAmount: 3 * M,
      outstanding: 2 * M,
      invoiceStatus: "FULL",
      missingInvoice: 0,
      waitingInvoices: [],
      invoices: [allocation("101", 5 * M)],
      vouchers: [
        settlementVoucher({
          amount: 3 * M,
          needsStatement: false,
          statement: bankStatement("BNK-1"),
          invoices: [netted("101", 3 * M)],
        }),
      ],
      todo: ["PAY"],
    });
    expect(read({ lines: [line] })).toEqual([
      "d-cus | PT-0012 | BNK-1 | HD-101 3 | 3 | MATCHED",
      "d-cus | - | - | HD-101 2 | 2 | UNPAID",
    ]);
    const [group] = reconcileGarageCase(
      caseSettlement({ lines: [line] }),
    ).groups;
    // Nút gỡ hóa đơn chỉ ở một dòng.
    expect(group.rows.map((r) => r.invoices[0].allocationId)).toEqual([
      "a-101",
      undefined,
    ]);
  });

  it("hóa đơn đã cấn ưu tiên đúng phiếu, dù phiếu đó đứng sau", () => {
    const pay = (id: string, invoice?: string) =>
      settlementVoucher({
        id,
        code: id,
        amount: M,
        needsStatement: false,
        statement: bankStatement(`B-${id}`),
        invoices: invoice ? [netted(invoice, M)] : [],
      });
    const line = insurerLine({
      vouchers: [pay("v1"), pay("v2", "1")],
      settledAmount: 2 * M,
      invoices: [allocation("1", M), allocation("2", M)],
      todo: ["NETTING"],
    });
    expect(read({ lines: [line] })).toEqual([
      "d-ins | v1 | B-v1 | HD-2 1 | 1 | NOT_NETTED",
      "d-ins | v2 | B-v2 | HD-1 1 | 1 | MATCHED",
    ]);
  });

  it("đủ chứng từ mà sao kê chưa cấn hóa đơn; API không đòi cấn thì là khớp", () => {
    expect(read({ lines: [unnettedLine()] })[0]).toMatch(/NOT_NETTED$/);
    expect(read({ lines: [unnettedLine({ todo: [] })] })[0]).toMatch(
      /MATCHED$/,
    );
  });

  it("hóa đơn không thuộc phiếu: hiện nhưng vẫn báo thiếu; hóa đơn của khoản khác thì không hiện", () => {
    const line = (otherDebts: number, inCase: boolean) =>
      insurerLine({
        invoices: [],
        invoiceStatus: "NONE",
        missingInvoice: 10 * M,
        vouchers: [
          settlementVoucher({
            needsStatement: false,
            otherDebts,
            invoices: [netted("9", 10 * M, inCase)],
          }),
        ],
      });
    expect(read({ lines: [line(0, false)] })).toEqual([
      "d-ins | PT-0012 | - | HD-9 10 ngoài | 10 | NO_INVOICE",
    ]);
    expect(read({ lines: [line(1, true)] })).toEqual([
      "d-ins | PT-0012 | - | - | 10 | NO_INVOICE",
    ]);
  });

  it("hoa hồng không cần hóa đơn; không có quyền hóa đơn thì không báo khớp", () => {
    const commission = insurerLine({
      kind: "COMMISSION",
      invoiceStatus: "COMMISSION",
      invoices: [],
      vouchers: [settlementVoucher({ needsStatement: false })],
    });
    expect(read({ lines: [commission] })[0]).toMatch(/NO_INVOICE_NEEDED$/);
    const data = { lines: [insurerLine({ invoices: [] })] };
    expect(read({ ...data, canViewInvoices: false })[0]).toMatch(
      /NO_STATEMENT\+INVOICE_HIDDEN$/,
    );
  });

  it("phần đã trừ nợ không qua phiếu thu chi có dòng riêng, tổng các dòng bằng Đã thu", () => {
    const { groups } = reconcileGarageCase(
      caseSettlement({
        lines: [
          insurerLine({ vouchers: [settlementVoucher({ amount: 6 * M })] }),
        ],
      }),
    );
    expect(groups[0].rows.map((r) => r.amount)).toEqual([6 * M, 4 * M]);
    expect(groups[0].settled).toBe(10 * M);
  });
});

describe("reconcileGarageCase: các thẻ", () => {
  it("tổng thẻ bằng tổng cột số tiền; thu chi ngoài công nợ ở thẻ riêng", () => {
    const { sections } = reconcileGarageCase(
      caseSettlement({ otherVouchers: [otherVoucher()] }),
    );
    expect(
      sections.map((s) => [
        s.kind,
        s.due / M,
        s.settled / M,
        s.remaining / M,
        s.rows.reduce((sum, r) => sum + (r.amount ?? 0), 0) / M,
      ]),
    ).toEqual([
      ["RECEIVABLE", 13.5, 10, 3.5, 13.5],
      ["PAYABLE", 3.2, 0, 3.2, 3.2],
      ["OTHER_RECEIPT", 0, 0, 0, 0],
      ["OTHER_PAYMENT", 0, 0.5, 0, 0.5],
    ]);
  });

  it("một phiếu trả hai hạng mục: mỗi hạng mục một dòng đúng phần của nó", () => {
    const part = (debtId: string, amount: number) =>
      settlementLine({
        debtId,
        direction: "PAYABLE",
        partyType: "SUPPLIER",
        originalAmount: amount,
        settledAmount: amount,
        outstanding: 0,
        missingInvoice: amount,
        waitingInvoices: [],
        vouchers: [
          settlementVoucher({ amount, voucherAmount: 0.55 * M, otherDebts: 1 }),
        ],
      });
    expect(
      read({ lines: [part("son", 0.3 * M), part("mua", 0.25 * M)] }),
    ).toEqual([
      "son | PT-0012 | - | - | 0.3 | NO_STATEMENT+NO_INVOICE",
      "mua | PT-0012 | - | - | 0.25 | NO_STATEMENT+NO_INVOICE",
    ]);
  });
});

describe("reconcileGarageCase: phiếu ngoài khoản", () => {
  it("dự thu và đã hủy tách riêng; chờ duyệt vẫn hiện nhưng không cộng", () => {
    const result = reconcileGarageCase(
      caseSettlement({
        lines: [],
        otherVouchers: [
          otherVoucher(),
          otherVoucher({ id: "p", status: "PENDING" }),
          otherVoucher({ id: "e", status: "EXPECTED" }),
          otherVoucher({ id: "c", status: "CANCELLED" }),
        ],
      }),
    );
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0]).toMatchObject({
      kind: "OTHER_PAYMENT",
      settled: 500_000,
    });
    expect(result.groups[0].rows.map((r) => r.statuses)).toEqual([
      ["NO_INVOICE_NEEDED"],
      ["PENDING"],
    ]);
    expect(result.expected.map((v) => v.id)).toEqual(["e"]);
    expect(result.cancelled.map((v) => v.id)).toEqual(["c"]);
  });

  it("không theo dõi nợ: chia theo bên trả, hóa đơn đã cấn nằm cùng dòng", () => {
    expect(
      read({
        lines: [],
        reference: reference({
          invoices: [
            { id: "1", code: "HD-1", amount: 0.5 * M },
            { id: "2", code: "HD-2", amount: 2 * M },
          ],
        }),
        otherVouchers: [
          receipt({ invoices: [netted("1", 0.5 * M)] }),
          receipt({
            id: "r2",
            code: "PT-2",
            payerType: "BH",
            amount: 2.1 * M,
            otherAmount: 0.1 * M,
          }),
        ],
      }),
    ).toEqual([
      "CUSTOMER | PT-1 | BNK-1 | HD-1 0.5 | 0.5 | MATCHED",
      "INSURER | PT-2 | BNK-1 | HD-2 2 | 2 | NOT_NETTED",
      "OTHER_RECEIPT | PT-2 | BNK-1 | - | 0.1 | NO_INVOICE_NEEDED",
    ]);
  });

  it("hóa đơn không chắc của bên nào thì để riêng; một bên thì ghép luôn", () => {
    const invoices = [{ id: "1", code: "HD-1", amount: 0.3 * M }];
    const otherVouchers = [receipt()];
    expect(
      read({ lines: [], otherVouchers, reference: reference({ invoices }) }),
    ).toEqual([
      "CUSTOMER | PT-1 | BNK-1 | - | 0.5 | NO_INVOICE",
      "INSURER | - | - | - | 2 | UNPAID+NO_INVOICE",
      "INVOICE | - | - | HD-1 0.3 | - | NOT_NETTED",
    ]);
    expect(
      read({
        lines: [],
        otherVouchers,
        reference: reference({ invoices, insurer: 0 }),
      }),
    ).toEqual([
      "CUSTOMER | PT-1 | BNK-1 | HD-1 0.3 | 0.5 | NO_INVOICE+NOT_NETTED",
    ]);
  });

  it("có khoản phải thu: phiếu thu ngoài khoản vào nhóm Thu khác", () => {
    expect(read({ lines: [], otherVouchers: [receipt()] })).toEqual([
      "OTHER_RECEIPT | PT-1 | BNK-1 | - | 0.5 | NO_INVOICE_NEEDED",
    ]);
  });
});
