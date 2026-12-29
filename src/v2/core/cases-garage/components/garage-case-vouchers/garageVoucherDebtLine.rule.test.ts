import { describe, expect, it } from "vitest";
import { createGarageVoucherDraft } from "./garageCaseVoucherDraft.helper";
import {
  debtLineLock,
  draftAfterDebtPicks,
  GarageVoucherDebtLock as Lock,
  debtPickExcess,
  isDebtPickBlocked,
  keepPicksForContent,
  planDebtPicks,
  selectableDebtLines,
  shownDebtPicks,
  type GarageVoucherDebtPick,
} from "./garageVoucherDebtLine.rule";
import {
  debtLine,
  payableLines,
  receivableLines,
} from "./mocks/garageVoucherDebtLines.fixture";

const receipt = createGarageVoucherDraft({ caseCode: "" }, "RECEIPT");
const payment = createGarageVoucherDraft({ caseCode: "" }, "PAYMENT");
const lines = [...receivableLines, ...payableLines];
const pick = (
  partyType: GarageVoucherDebtPick["partyType"],
  amount: number,
  partyKey = "",
): GarageVoucherDebtPick => ({ partyType, partyKey, amount });
const [stock, paint, glass, broker] = payableLines;

describe("khoản hiện trong bảng", () => {
  it("phiếu thu chỉ có phải thu, phiếu chi chỉ có phải trả", () => {
    expect(selectableDebtLines(receipt, lines)).toEqual(receivableLines);
    expect(selectableDebtLines(payment, lines)).toEqual(payableLines);
  });

  it.each([
    ["10. Vật tư tiêu hao", 0],
    ["6.3. HH chung", 0],
    ["6.2. HH giám định viên", 0],
    ["6.1. HH môi giới", 4],
    ["9. Phụ tùng / vật tư", 4],
  ])("nội dung %s: %i khoản", (paymentContent, count) => {
    expect(
      selectableDebtLines({ ...payment, paymentContent }, lines),
    ).toHaveLength(count);
  });

  it("chỉ có hoa hồng mà đang chi vật tư thì không có khoản để chọn", () => {
    expect(
      selectableDebtLines(
        { ...payment, paymentContent: "9. Phụ tùng / vật tư" },
        [broker],
      ),
    ).toEqual([]);
  });
});

describe("khóa khoản", () => {
  it("hết nợ chỉ khóa hoa hồng; hoa hồng và NCC không đi chung", () => {
    expect(debtLineLock(glass, [], false)).toBeNull();
    expect(debtLineLock({ ...broker, balance: 0 }, [], false)).toBe(
      Lock.SETTLED,
    );
    expect(debtLineLock(paint, [], false)).toBeNull();
    const supplier = [pick("SUPPLIER", 1)];
    expect(debtLineLock(broker, supplier, false)).toBe(Lock.COMMISSION_ALONE);
    expect(debtLineLock(paint, supplier, false)).toBeNull();
    const commission = [pick("COMMISSION_BROKER", 1)];
    expect(debtLineLock(stock, commission, false)).toBe(Lock.COMMISSION_ACTIVE);
    expect(debtLineLock(broker, commission, true)).toBeNull();
  });
});

describe("tự chia và cách đang chia", () => {
  it("bên trả trước, mỗi khoản tối đa số còn nợ", () => {
    expect(planDebtPicks(receipt, lines, 6_000_000)).toEqual([
      pick("CUSTOMER", 5_000_000),
      pick("INSURER", 1_000_000),
    ]);
    expect(
      planDebtPicks({ ...receipt, payerType: "BH" }, lines, 6_000_000),
    ).toEqual([pick("INSURER", 6_000_000)]);
    // Phiếu chi thường không tự trừ hoa hồng.
    expect(planDebtPicks(payment, lines, 9_000_000)).toEqual([
      pick("SUPPLIER", 1_500_000),
      pick("SUPPLIER", 3_000_000, "NCC1"),
    ]);
  });

  it("phiếu cũ hiện đúng phần đang trừ; lệch số tiền thì hiện cách sẽ chia", () => {
    const own = [
      debtLine("CUSTOMER", 5_000_000, { voucherAmount: 300 }),
      debtLine("INSURER", 8_000_000, { voucherAmount: 700 }),
    ];
    const item = { key: "1", caseId: "c", amount: 1000 };
    expect(shownDebtPicks(item, receipt, own)).toEqual([
      pick("CUSTOMER", 300),
      pick("INSURER", 700),
    ]);
    expect(shownDebtPicks({ ...item, amount: 900 }, receipt, own)).toEqual([
      pick("CUSTOMER", 900),
    ]);
    expect(shownDebtPicks({ ...item, picks: [] }, receipt, own)).toEqual([]);
  });

  it("phần dư = số nhập trừ số còn nợ; chỉ hoa hồng bị chặn", () => {
    const over = pick("SUPPLIER", 1_500_001);
    expect(debtPickExcess(over, lines)).toBe(1);
    expect(debtPickExcess(pick("SUPPLIER", 1_500_000), lines)).toBe(0);
    expect(isDebtPickBlocked(over, lines)).toBe(false);
    expect(isDebtPickBlocked(pick("COMMISSION_BROKER", 9e9), lines)).toBe(true);
  });
});

describe("kéo theo bên trả và nội dung", () => {
  it("chỉ bảo hiểm thì bên trả BH; cả hai thì giữ bên trả", () => {
    expect(draftAfterDebtPicks(receipt, [pick("INSURER", 1)])).toMatchObject({
      payerType: "BH",
      paymentContent: "3. BH thanh toán",
    });
    const both = [pick("CUSTOMER", 1), pick("INSURER", 1)];
    expect(draftAfterDebtPicks(receipt, both)).toBe(receipt);
  });

  it("hoa hồng đặt nội dung 6.x; chọn NCC khi đang ở 6.x thì để trống nội dung", () => {
    const commission = draftAfterDebtPicks(payment, [
      pick("COMMISSION_BROKER", 1),
    ]);
    expect(commission.paymentContent).toBe("6.1. HH môi giới");
    expect(
      draftAfterDebtPicks(commission, [pick("SUPPLIER", 1)]).paymentContent,
    ).toBe("");
  });

  it("đổi nội dung thì bỏ khoản không còn hợp", () => {
    const picks = [pick("SUPPLIER", 1)];
    const keep = (paymentContent: string) =>
      keepPicksForContent({ ...payment, paymentContent }, picks);
    expect(keep("9. Phụ tùng / vật tư")).toEqual(picks);
    expect(keep("6.1. HH môi giới")).toEqual([]);
    expect(keep("4. HHBH")).toEqual([]);
  });
});
