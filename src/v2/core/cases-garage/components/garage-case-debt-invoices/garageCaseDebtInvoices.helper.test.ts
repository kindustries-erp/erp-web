import { describe, expect, it } from "vitest";
import {
  draftError,
  draftTotal,
  formatDebtInvoiceDate,
  type GarageDebtInvoiceDraft,
  garageDebtInvoicePartyLabel,
  toggleDraftInvoice,
} from "./garageCaseDebtInvoices.helper";
import { garageCaseDebtInvoicesLocale } from "./garageCaseDebtInvoices.locale";
import { debtInvoiceCandidate } from "./mocks/garageCaseDebtInvoices.fixture";

const t = (key: string, options?: Record<string, unknown>) =>
  options
    ? `${key.split(".").pop()} ${Object.values(options).join(" ")}`
    : key.split(".").pop()!;
const invoice = debtInvoiceCandidate();
const other = debtInvoiceCandidate({
  invoiceId: "i-104",
  code: "C26T-104",
  remaining: 9_000_000,
});

describe("lựa chọn hóa đơn để cấn", () => {
  it("điền sẵn phần nhỏ hơn giữa hóa đơn còn lại và khoản còn thiếu, chọn lại thì bỏ", () => {
    let draft = toggleDraftInvoice({}, invoice, 4_000_000);
    expect(draftTotal(draft)).toBe(2_500_000);
    draft = toggleDraftInvoice(draft, other, 4_000_000);
    expect(draft["i-104"].amount).toBe(1_500_000);
    expect(draftError(draft, 4_000_000, t)).toBeNull();
    expect(toggleDraftInvoice(draft, invoice, 4_000_000)).not.toHaveProperty(
      "i-103",
    );
  });

  it("khoản đã đủ thì chọn thêm để trống số tiền và báo phải nhập", () => {
    const draft = toggleDraftInvoice(
      toggleDraftInvoice({}, other, 4_000_000),
      invoice,
      4_000_000,
    );
    expect(draft["i-103"].amount).toBeNull();
    expect(draftError(draft, 4_000_000, t)).toBe("amountRequired");
  });

  it("báo vượt số còn lại của hóa đơn, rồi vượt số còn thiếu của khoản", () => {
    const set = (amount: number): GarageDebtInvoiceDraft => ({
      "i-103": { invoice, amount },
    });
    expect(draftError(set(2_500_001), 4_000_000, t)).toBe(
      "overInvoice C26T-103 2.500.000",
    );
    expect(draftError(set(2_000_001), 2_000_000, t)).toBe("overDebt 1");
    expect(draftError({}, 0, t)).toBeNull();
  });

  it("cộng số lẻ không lệch", () => {
    const draft = {
      a: { invoice, amount: 0.1 },
      b: { invoice, amount: 0.2 },
    };
    expect(draftTotal(draft)).toBe(0.3);
    expect(draftError(draft, 0.3, t)).toBeNull();
  });
});

describe("nhãn", () => {
  it("khoản vật tư kho không ghi nhà cung cấp; ngày trống là gạch", () => {
    const party = { partyType: "INSURER", partyName: "Bảo hiểm X" };
    expect(garageDebtInvoicePartyLabel({ ...party, status: "NONE" }, t)).toBe(
      "INSURER: Bảo hiểm X",
    );
    expect(garageDebtInvoicePartyLabel({ ...party, status: "STOCK" }, t)).toBe(
      "STOCK",
    );
    expect(formatDebtInvoiceDate("2026-07-12")).toBe("12/07/2026");
    expect(formatDebtInvoiceDate(null)).toBe("—");
  });

  it("tiếng Việt và tiếng Anh có cùng bộ key", () => {
    const keys = (value: unknown, path = ""): string[] =>
      typeof value === "object" && value
        ? Object.entries(value).flatMap(([k, v]) => keys(v, `${path}.${k}`))
        : [path];
    const { vi, en } = garageCaseDebtInvoicesLocale;
    expect(keys(en)).toEqual(keys(vi));
  });
});
