import { describe, expect, it } from "vitest";
import {
  amountForStatement,
  createSettlementDraft,
  settlementDraftError,
  settlementSources,
  toSettleRequest,
  type GarageSettlementDraft,
} from "./garageSettlementDraft.helper";
import type { GarageSettlementLine } from "./garageCaseSettlement.type";
import {
  ALL_ALLOWED,
  insurerLine,
  settlementLine,
  settlementStatement,
  settlementVoucher,
  unnettedLine,
} from "./mocks/garageCaseSettlement.fixture";

const t = (key: string, options?: Record<string, unknown>) =>
  [key.split(".").pop(), ...Object.values(options ?? {})].join(" ");
const kinds = (
  line: GarageSettlementLine,
  can: Partial<typeof ALL_ALLOWED> = {},
) => settlementSources(line, { ...ALL_ALLOWED, ...can }).map((s) => s.kind);
const draftOf = (
  line: GarageSettlementLine,
  patch: Partial<GarageSettlementDraft> = {},
) => ({ ...createSettlementDraft(line, ALL_ALLOWED, "2026-07-20"), ...patch });

describe("nguồn tiền", () => {
  it("theo việc còn thiếu và quyền", () => {
    expect(kinds(settlementLine())).toEqual(["STATEMENT", "CASH", "NONE"]);
    expect(kinds(settlementLine({ todo: ["PAY"] }))).toEqual([
      "STATEMENT",
      "CASH",
    ]);
    expect(kinds(settlementLine(), { pay: false })).toEqual(["NONE"]);
    expect(kinds(insurerLine())).toEqual(["VOUCHER"]);
    expect(
      kinds(
        insurerLine({
          todo: ["PAY", "STATEMENT"],
          vouchers: [
            settlementVoucher(),
            settlementVoucher({ id: "v-2", needsStatement: false }),
          ],
        }),
      ),
    ).toEqual(["STATEMENT", "CASH", "VOUCHER"]);
  });
});

describe("mở cửa sổ", () => {
  it("điền sẵn đủ số còn nợ và hóa đơn đã gắn vào phiếu; chưa chọn sao kê", () => {
    const line = settlementLine();
    const draft = draftOf(line);
    expect(draft).toMatchObject({ amount: 3_500_000, statement: null });
    expect(draft.invoices["i-101"].amount).toBe(3_500_000);
    expect(settlementDraftError(draft, line, t)).toBe("statement");
    expect(
      createSettlementDraft(
        line,
        { ...ALL_ALLOWED, invoice: false },
        "2026-07-20",
      ).invoices,
    ).toEqual({});
  });
});

describe("kiểm và gửi", () => {
  const line = settlementLine();
  const statement = settlementStatement();

  it("thu từ sao kê kèm hóa đơn", () => {
    const draft = draftOf(line, { statement });
    expect(settlementDraftError(draft, line, t)).toBeNull();
    expect(toSettleRequest(draft, "d-cus")).toEqual({
      debtId: "d-cus",
      payment: {
        kind: "STATEMENT",
        statementId: "b-711",
        amount: 3_500_000,
      },
      invoices: [{ invoiceId: "i-101", amount: 3_500_000 }],
    });
  });

  it("số tiền: trống, vượt nợ, vượt sao kê", () => {
    const error = (patch: Partial<GarageSettlementDraft>) =>
      settlementDraftError(draftOf(line, { statement, ...patch }), line, t);
    expect(error({ amount: null })).toBe("amount");
    expect(error({ amount: 3_500_001 })).toBe("overDebt 3.500.000");
    const small = settlementStatement({ remainingAmount: 1_000_000 });
    expect(amountForStatement(line, small)).toBe(1_000_000);
    expect(error({ statement: small })).toBe(
      "overStatement BNK-0711 1.000.000",
    );
  });

  it("tiền mặt cần ngày; hóa đơn sai số thì báo lỗi hóa đơn", () => {
    const cash = draftOf(line, { source: { kind: "CASH" } });
    expect(settlementDraftError(cash, line, t)).toBeNull();
    expect(toSettleRequest(cash, "d-cus").payment).toEqual({
      kind: "CASH",
      amount: 3_500_000,
      transDate: "2026-07-20",
    });
    expect(settlementDraftError({ ...cash, transDate: null }, line, t)).toBe(
      "date",
    );
    const invoices = {
      "i-101": { ...cash.invoices["i-101"], amount: 3_500_001 },
    };
    expect(settlementDraftError({ ...cash, invoices }, line, t)).toContain(
      "overInvoice",
    );
  });

  it("phiếu đã có: phải chọn sao kê hoặc hóa đơn; gửi không kèm số tiền", () => {
    const paid = insurerLine();
    const draft = draftOf(paid);
    expect(settlementDraftError(draft, paid, t)).toBe("nothing");
    const linked = { ...draft, statement };
    expect(settlementDraftError(linked, paid, t)).toBeNull();
    expect(toSettleRequest(linked, "d-ins")).toEqual({
      debtId: "d-ins",
      payment: { kind: "VOUCHER", voucherId: "v-12", statementId: "b-711" },
      invoices: [],
    });
  });

  it("chỉ thiếu phần cấn: không phải chọn gì, gửi netting", () => {
    const paid = unnettedLine();
    expect(kinds(paid)).toEqual(["NONE"]);
    const draft = draftOf(paid);
    expect(settlementDraftError(draft, paid, t)).toBeNull();
    expect(toSettleRequest(draft, "d-ins")).toEqual({
      debtId: "d-ins",
      invoices: [],
      netting: true,
    });
    const denied = createSettlementDraft(
      paid,
      { ...ALL_ALLOWED, net: false },
      "2026-07-20",
    );
    expect(settlementDraftError(denied, paid, t)).toBe("nothing");
  });

  it("chỉ cấn hóa đơn thì không có phần tiền", () => {
    const draft = draftOf(line, { source: { kind: "NONE" } });
    expect(settlementDraftError(draft, line, t)).toBeNull();
    expect(toSettleRequest(draft, "d-cus")).not.toHaveProperty("payment");
    expect(settlementDraftError({ ...draft, invoices: {} }, line, t)).toBe(
      "nothing",
    );
  });
});
