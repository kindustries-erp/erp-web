import { describe, expect, it } from "vitest";
import {
  settlementAction,
  settlementEffectTexts,
} from "./garageCaseSettlement.helper";
import { garageCaseSettlementLocale } from "./garageCaseSettlement.locale";
import {
  ALL_ALLOWED,
  insurerLine,
  settlementLine,
  settlementResult,
  unnettedLine,
} from "./mocks/garageCaseSettlement.fixture";

/** Dịch bằng chữ Việt thật để kiểm luôn key và biến trong câu. */
const t = (key: string, options: Record<string, unknown> = {}) => {
  const text = key
    .replace("v2.garageCaseSettlement.", "")
    .split(".")
    .reduce<unknown>(
      (node, part) => (node as Record<string, unknown>)?.[part],
      garageCaseSettlementLocale.vi,
    );
  return typeof text === "string"
    ? text.replace(/\{\{(\w+)\}\}/g, (_, name) => String(options[name]))
    : key;
};

describe("nút của khoản", () => {
  it("chỉ tính việc còn thiếu mà người xem làm được", () => {
    const none = {
      pay: false,
      statement: false,
      cancel: false,
      invoice: false,
      net: false,
    };
    expect(settlementAction(settlementLine(), ALL_ALLOWED)).toBe("PAY");
    expect(
      settlementAction(settlementLine(), { ...ALL_ALLOWED, pay: false }),
    ).toBe("COMPLETE");
    expect(settlementAction(insurerLine(), ALL_ALLOWED)).toBe("COMPLETE");
    expect(
      settlementAction(insurerLine(), { ...ALL_ALLOWED, statement: false }),
    ).toBeNull();
    expect(settlementAction(settlementLine(), none)).toBeNull();
    expect(settlementAction(unnettedLine(), ALL_ALLOWED)).toBe("COMPLETE");
    expect(
      settlementAction(unnettedLine(), { ...ALL_ALLOWED, net: false }),
    ).toBeNull();
    expect(
      settlementAction(settlementLine({ todo: [] }), ALL_ALLOWED),
    ).toBeNull();
  });
});

describe("câu ảnh hưởng", () => {
  it("thu từ sao kê, cấn hóa đơn; nợ còn lại ở cuối", () => {
    const { data } = settlementResult({
      effects: [
        {
          type: "VOUCHER_CREATED",
          voucherCode: null,
          statementCode: "BNK-0711",
          amount: 3_500_000,
        },
        {
          type: "INVOICE_ALLOCATED",
          invoiceCode: "C26T-101",
          amount: 3_500_000,
        },
        {
          type: "STATEMENT_NETTED",
          statementCode: "BNK-0711",
          invoiceCode: "C26T-101",
          amount: 3_500_000,
        },
      ],
    });
    expect(settlementEffectTexts(data, "RECEIVABLE", t)).toEqual([
      "Tạo phiếu thu 3.500.000, gắn sao kê BNK-0711",
      "Cấn hóa đơn C26T-101 vào khoản: 3.500.000",
      "Cấn sao kê BNK-0711 với hóa đơn C26T-101: 3.500.000",
      "Khoản này còn nợ 0",
    ]);
  });

  it("hủy phiếu dùng chung: báo khoản khác và nợ tăng lại; gỡ sao kê thì nợ không đổi", () => {
    const cancel = settlementResult({
      effects: [
        {
          type: "VOUCHER_CANCELLED",
          voucherCode: "PT-0012",
          amount: 5,
          otherDebts: 2,
        },
      ],
      outstandingBefore: 0,
      outstandingAfter: 3,
    });
    expect(settlementEffectTexts(cancel.data, "RECEIVABLE", t)).toEqual([
      "Hủy phiếu PT-0012: 5. Phiếu này còn trả cho 2 khoản khác",
      "Nợ tăng lại 3",
    ]);
    const unlink = settlementResult({
      effects: [
        {
          type: "STATEMENT_UNLINKED",
          voucherCode: "PT-0012",
          statementCode: "BNK-0720",
          otherDebts: 0,
        },
      ],
      outstandingBefore: 0,
      outstandingAfter: 0,
    });
    expect(settlementEffectTexts(unlink.data, "RECEIVABLE", t)).toEqual([
      "Gỡ sao kê BNK-0720 khỏi phiếu PT-0012",
      "Công nợ không đổi",
    ]);
  });
});

it("tiếng Việt và tiếng Anh có cùng bộ key", () => {
  const keys = (value: unknown, path = ""): string[] =>
    typeof value === "object" && value
      ? Object.entries(value).flatMap(([k, v]) => keys(v, `${path}.${k}`))
      : [path];
  const { vi, en } = garageCaseSettlementLocale;
  expect(keys(en)).toEqual(keys(vi));
});
