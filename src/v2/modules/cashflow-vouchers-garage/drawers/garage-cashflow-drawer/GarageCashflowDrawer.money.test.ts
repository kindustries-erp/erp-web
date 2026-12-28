import { describe, expect, it } from "vitest";
import {
  createGarageVoucherDraft,
  type GarageVoucherDebtLine,
} from "@/v2/core/cases-garage";
import {
  changeDraft,
  pickCase,
  settlePending,
} from "./GarageCashflowDrawer.changes";
import {
  moneyOf,
  splitErrorOf,
  type GarageCashflowFormState,
} from "./GarageCashflowDrawer.money";
import {
  changeOther,
  changePickAmount,
  patchItem,
  toggleCaseOther,
  togglePick,
} from "./GarageCashflowDrawer.picks";
import { splitsPayload, SplitPending } from "./GarageCashflowDrawer.splits";

const line = (
  partyType: GarageVoucherDebtLine["partyType"],
  balance: number,
  partyKey = "",
): GarageVoucherDebtLine => ({
  debtId: `${partyType}${partyKey}`,
  direction: "PAYABLE",
  partyType,
  partyKey,
  partyCode: null,
  partyName: partyKey || null,
  originalAmount: balance,
  settledAmount: 0,
  balance,
  voucherAmount: 0,
});
const stock = line("SUPPLIER", 1500);
const paint = line("SUPPLIER", 3000, "NCC");
const broker = line("COMMISSION_BROKER", 500);
const linesOf =
  (lines: GarageVoucherDebtLine[], loading = false) =>
  () => ({
    lines,
    loading,
  });
const all = linesOf([stock, paint, broker]);
const state = (
  patch: Partial<GarageCashflowFormState> = {},
): GarageCashflowFormState => ({
  draft: createGarageVoucherDraft({ caseCode: "" }, "PAYMENT"),
  items: [{ key: "1", caseId: "c1", amount: null, picks: [] }],
  typed: false,
  other: null,
  otherNote: "",
  ...patch,
});
const typed = (amount: number) =>
  changeDraft(state(), { ...state().draft, amount });

describe("số tiền phiếu", () => {
  it("chưa gõ: tổng khoản cộng Khác; gõ rồi: phần dư là Khác; sửa Khác thì tự cộng lại", () => {
    let s = togglePick(state(), 0, paint, all);
    s = changeOther(s, 1000);
    expect(moneyOf(s)).toEqual({ total: 4000, allocated: 3000, other: 1000 });
    s = changeDraft(s, { ...s.draft, amount: 5000 });
    expect(moneyOf(s)).toEqual({ total: 5000, allocated: 3000, other: 2000 });
    s = changeOther(s, 100);
    expect(moneyOf(s).total).toBe(3100);
  });

  it("sửa số tiền một khoản: tổng phiếu đi theo, khoản khác giữ nguyên", () => {
    let s = togglePick(state(), 0, stock, all);
    s = togglePick(s, 0, paint, all);
    s = changePickAmount(s, 0, paint, 1000, all);
    expect(s.items[0].picks?.map((p) => p.amount)).toEqual([1500, 1000]);
    expect(moneyOf(s)).toEqual({ total: 2500, allocated: 2500, other: 0 });
  });

  it("đã gõ số tiền: tick chỉ điền phần còn lại, hết thì để trống", () => {
    let s = togglePick(typed(2000), 0, stock, all);
    s = togglePick(s, 0, paint, all);
    expect(s.items[0].picks?.map((p) => p.amount)).toEqual([1500, 500]);
    const full = togglePick(typed(1500), 0, stock, all);
    expect(togglePick(full, 0, paint, all).items[0].picks?.[1].amount).toBe(
      null,
    );
  });

  it("bỏ tick thì bỏ cả số tiền", () => {
    const s = togglePick(togglePick(state(), 0, stock, all), 0, stock, all);
    expect(s.items[0]).toMatchObject({ picks: [], amount: null });
  });
});

describe("dư và Khác của phiếu này", () => {
  const check = { requireReason: true, checkBalance: true };

  it("khoản đã hết nợ: tick thì ô tiền để trống; nhập quá số còn nợ vẫn lưu, gửi kèm đồng ý ghi dư", () => {
    const settled = line("SUPPLIER", 0, "HET");
    const lines = linesOf([settled, stock]);
    let s = togglePick(state(), 0, settled, lines);
    expect(s.items[0].picks?.[0].amount).toBeNull();
    s = changePickAmount(s, 0, settled, 300, lines);
    s = togglePick(s, 0, stock, lines);
    expect(splitErrorOf(s, lines, check)).toBeNull();
    const [body] = splitsPayload(s.items, () => [settled, stock]);
    expect(body.debtLines?.map((l) => l.acceptOver)).toEqual([true, undefined]);
  });

  it("chỉ có Khác: lưu được, tổng phiếu cộng cả phần này, payload không có khoản nợ", () => {
    let s = toggleCaseOther(typed(700), 0);
    expect(s.items[0].other).toEqual({ amount: 700, note: "" });
    s = patchItem(s, 0, { other: { amount: 700, note: " Gửi xe " } });
    expect(moneyOf(s)).toEqual({ total: 700, allocated: 700, other: 0 });
    expect(splitErrorOf(s, all, check)).toBeNull();
    expect(splitsPayload(s.items, () => [])).toEqual([
      { caseId: "c1", amount: 0, otherAmount: 700, otherNote: "Gửi xe" },
    ]);
    expect(toggleCaseOther(s, 0).items[0].other).toBeUndefined();
  });

  it("đã gõ số tiền: khoản nợ tick sau chỉ nhận phần còn lại sau Khác", () => {
    let s = patchItem(typed(2000), 0, { other: { amount: 800, note: "a" } });
    s = togglePick(s, 0, stock, all);
    expect(s.items[0].picks?.[0].amount).toBe(1200);
  });

  it("đổi sang nội dung không trừ nợ hoặc đổi Thu/Chi thì bỏ Khác", () => {
    const s = patchItem(state(), 0, { other: { amount: 800, note: "a" } });
    const draft = { ...s.draft, amount: 800 };
    for (const patch of [
      { paymentContent: "12. Chi ngoài phiếu dịch vụ" },
      { voucherType: "RECEIPT" as const },
    ])
      expect(
        changeDraft(s, { ...draft, ...patch }).items[0].other,
      ).toBeUndefined();
  });
});

describe("đổi nội dung, Thu/Chi", () => {
  it("nội dung không trừ nợ: giữ số tiền gắn phiếu, bỏ cách chia", () => {
    const s = togglePick(state(), 0, stock, all);
    const next = changeDraft(s, {
      ...s.draft,
      amount: 1500,
      paymentContent: "12. Chi ngoài phiếu dịch vụ",
    });
    expect(next.items[0]).toMatchObject({ amount: 1500, picks: undefined });
  });

  it("đổi Thu/Chi thì chọn lại khoản từ đầu", () => {
    const s = togglePick(state(), 0, stock, all);
    const next = changeDraft(s, {
      ...s.draft,
      amount: 1500,
      voucherType: "RECEIPT",
    });
    expect(next.items[0]).toMatchObject({ amount: null, picks: [] });
    expect(moneyOf(next).total).toBeNull();
  });
});

describe("tải xong khoản nợ", () => {
  it("điền sẵn từ màn khác: tick theo số tiền, không quá số còn nợ", () => {
    const s = state({
      items: [
        { key: "1", caseId: "c1", amount: 9000, pending: SplitPending.PLAN },
      ],
    });
    expect(settlePending(s, linesOf([], true))).toBe(s);
    const done = settlePending(s, all);
    expect(done.items[0].picks?.map((p) => p.amount)).toEqual([1500, 3000]);
    expect(moneyOf(done).total).toBe(4500);
  });

  it("phiếu DV vừa chọn không có khoản: nhận phần tiền còn lại", () => {
    const option = {
      id: "c9",
      caseCode: "SC-9",
      licensePlate: "51A",
      customerName: "A",
    };
    const s = pickCase(typed(700), 0, option);
    expect(s.items[0].pending).toBe(SplitPending.SUGGEST);
    expect(settlePending(s, linesOf([])).items[0].amount).toBe(700);
    expect(settlePending(s, all).items[0]).toMatchObject({
      amount: null,
      picks: [],
    });
  });
});

describe("kiểm khi lưu", () => {
  const check = { requireReason: true, checkBalance: true };
  it.each([
    ["đang tải", "LINES_LOADING", { pending: SplitPending.SUGGEST }],
    ["chưa tick", "NO_LINE", {}],
    [
      "tick chưa có số tiền",
      "INVALID_AMOUNT",
      {
        picks: [{ partyType: "SUPPLIER" as const, partyKey: "", amount: null }],
      },
    ],
    [
      "hoa hồng quá còn nợ",
      "LINE_OVER",
      {
        amount: 501,
        picks: [
          {
            partyType: "COMMISSION_BROKER" as const,
            partyKey: "",
            amount: 501,
          },
        ],
      },
    ],
    [
      "khác của phiếu thiếu số tiền",
      "INVALID_AMOUNT",
      { other: { amount: null, note: "Gửi xe" } },
    ],
    [
      "khác của phiếu thiếu lý do",
      "OTHER_REASON",
      { other: { amount: 10, note: " " } },
    ],
  ])("%s", (_name, code, patch) => {
    const s = state();
    s.items = [{ ...s.items[0], ...patch }];
    expect(splitErrorOf(s, all, check)).toBe(code);
  });

  it("ô Khác cần lý do; phiếu cũ không đổi tiền thì không bắt", () => {
    const s = changeOther(togglePick(state(), 0, stock, all), 10);
    expect(splitErrorOf(s, all, check)).toBe("OTHER_REASON");
    expect(splitErrorOf(s, all, { ...check, requireReason: false })).toBeNull();
    expect(splitErrorOf({ ...s, otherNote: "Phí" }, all, check)).toBeNull();
  });
});
