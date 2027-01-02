import { describe, expect, it } from "vitest";
import { financeReconFixture as view } from "../testing/financeRecon.fixture";
import type {
  FinanceReconDraftRow,
  FinanceReconSheetKey,
  FinanceReconUiState,
} from "./financeRecon.type";
import { financeReconSheets } from "./financeReconColumns.rule";
import {
  acceptFinanceSuggestions,
  changeFinanceTarget,
  countFinanceFills,
  financeLinkRoom,
  rebuildFinance,
  resetFinanceRow,
  setFinanceField,
  setFinanceLink,
  setFinanceMemo,
} from "./financeReconDraft.rule";
import { buildFinanceRecon, indexFinanceRecon } from "./financeReconModel.rule";
import { financeDocumentOptions } from "./financeReconPicker.rule";
import { toFinanceReconDiff } from "./financeReconReview.rule";
import {
  financeLinkTarget,
  financeReconRows,
  financeReconTotals,
  shownFinanceRows,
} from "./financeReconSheet.rule";

const k = (key: string) => key;
const index = indexFinanceRecon(view);
const build = (draft: FinanceReconDraftRow[] = []) =>
  buildFinanceRecon(view, index, draft);
const rowsOf = (
  sheet: FinanceReconSheetKey,
  draft: FinanceReconDraftRow[] = [],
  extra: string[] = [],
) => financeReconRows({ model: build(draft), extra: new Set(extra), k }, sheet);
const rowOf = (
  sheet: FinanceReconSheetKey,
  id: string,
  draft: FinanceReconDraftRow[] = [],
) => rowsOf(sheet, draft).find((r) => r.id === `${sheet}:${id}`)!;
const link = (sourceId: string, invoiceId: string, amount: number) =>
  setFinanceLink([], index, { sourceId, invoiceId, amount });

describe("số còn lại và kết luận", () => {
  it("lúc mở: theo số máy chủ, chỉ chứng từ trong kỳ", () => {
    const verdicts = Object.fromEntries(
      rowsOf("statement").map((r) => [r.sourceId, r.verdict]),
    );
    expect(verdicts).toEqual({
      s1: "noInvoice",
      s2: "partial",
      s3: "done",
      s4: "exempt",
      s5: "noInvoice",
    });
    expect(rowOf("statement", "s2").cells.left).toBe(2_500_000);
    expect(rowOf("statement", "s4").cells.left).toBeNull();
    expect(
      Object.fromEntries(
        rowsOf("invoice").map((r) => [r.invoiceId, r.verdict]),
      ),
    ).toEqual({
      i1: "noMoney",
      i2: "noMoney",
      i3: "partial",
      i4: "done",
      i5: "noMoney",
      i6: "pending",
    });
  });

  it("một khoản tiền hai hóa đơn: điền ở sheet này, sheet kia đúng ngay", () => {
    let draft = changeFinanceTarget(
      [],
      build(),
      rowOf("statement", "s1"),
      "i1",
    )!;
    expect(rowOf("statement", "s1", draft)).toMatchObject({
      verdict: "partial",
      cells: { amount: 3_000_000, left: 2_000_000 },
    });
    const blank = rowsOf("statement", draft, ["statement:s1"]).find(
      (r) => r.id === "statement:s1:+",
    )!;
    draft = changeFinanceTarget(draft, build(draft), blank, "i2")!;
    expect(rowOf("statement", "s1", draft).verdict).toBe("done");
    expect(
      rowsOf("statement", draft).filter((r) => r.sourceId === "s1"),
    ).toHaveLength(2);
    for (const id of ["i1", "i2"]) {
      expect(rowOf("invoice", id, draft)).toMatchObject({
        verdict: "done",
        cells: { statement: "BNK-s1", left: 0 },
      });
    }
  });

  it("số tiền tự lấy phần còn lại nhỏ hơn; trần tính cả phần cặp đang giữ", () => {
    expect(financeLinkRoom(build(), "s2", "i3")).toBe(2_000_000);
    expect(financeLinkRoom(build(), "s2", "i1")).toBe(2_500_000);
    // Đổi i3 sang i1: 1.500.000 của cặp cũ được trả lại cho dòng tiền.
    const draft = changeFinanceTarget(
      [],
      build(),
      rowOf("statement", "s2"),
      "i1",
    )!;
    expect(draft).toEqual([
      expect.objectContaining({ id: "link:s2:i3", amount: 0 }),
      expect.objectContaining({ id: "link:s2:i1", amount: 3_000_000 }),
    ]);
    expect(rowOf("invoice", "i3", draft).cells.left).toBe(2_000_000);
  });

  it("chứng từ hết chỗ thì không nhận", () => {
    expect(
      changeFinanceTarget([], build(), rowOf("statement", "s1"), "i4"),
    ).toBeNull();
  });
});

describe("nháp", () => {
  it("về đúng giá trị đã ghi thì không còn là thay đổi", () => {
    const draft = link("s2", "i3", 1_000_000);
    expect(countFinanceFills(draft)).toBe(1);
    expect(
      setFinanceLink(draft, index, {
        sourceId: "s2",
        invoiceId: "i3",
        amount: 1_500_000,
        note: "đợt 1",
      }),
    ).toEqual([]);
    const field = setFinanceField([], build(), "s1", "partnerId", "p2");
    expect(field).toHaveLength(1);
    expect(setFinanceField(field, build(), "s1", "partnerId", "p1")).toEqual(
      [],
    );
  });

  it("ghi chú riêng không tính là ô sẽ ghi, bỏ thay đổi vẫn giữ", () => {
    const row = rowOf("statement", "s1");
    const draft = setFinanceMemo(link("s1", "i2", 1), row, " hỏi lại ");
    expect(countFinanceFills(draft)).toBe(1);
    expect(rowOf("statement", "s1", draft).cells.memo).toBe("hỏi lại");
    expect(resetFinanceRow(draft, row)).toEqual([
      { id: "memo:s:s1", kind: "MEMO", text: "hỏi lại" },
    ]);
  });

  it("đổi mục đích sang loại không cần hóa đơn thì kết luận đổi, gợi ý mất", () => {
    const draft = setFinanceField([], build(), "s5", "purpose", "BANK_FEE");
    expect(rowOf("statement", "s5", draft)).toMatchObject({
      verdict: "exempt",
      suggestion: undefined,
      cells: { purpose: "Phí ngân hàng", classification: "Kinh doanh" },
    });
  });
});

describe("gợi ý", () => {
  it("nhận gợi ý chỉ ghi các trường của nháp; gợi ý trùng hóa đơn thì bỏ qua cái sau", () => {
    const strong = view.suggestions.filter((s) => s.strong);
    const twice = [...strong, { ...strong[0], sourceId: "s4" }];
    const result = acceptFinanceSuggestions([], build(), twice);
    expect(result).toEqual({
      accepted: 1,
      draft: [
        {
          id: "link:s5:i5",
          kind: "LINK",
          sourceId: "s5",
          invoiceId: "i5",
          amount: 700_000,
          note: null,
        },
      ],
    });
    expect(rebuildFinance(build(), result.draft).suggestions).toHaveLength(1);
  });

  it("danh sách chọn: gợi ý đứng đầu, đúng chiều tiền, hết chỗ thì giấu, chờ điều chỉnh thì không có", () => {
    const options = financeDocumentOptions(
      build(),
      rowOf("statement", "s1"),
      k,
    );
    expect(options[0]).toMatchObject({
      value: "i1",
      group: "page.suggested",
    });
    expect(options.map((o) => o.value)).not.toContain("i5");
    expect(options.map((o) => o.value)).not.toContain("i6");
    expect(options.find((o) => o.value === "i4")?.extra).toBe(true);
  });
});

describe("sheet", () => {
  const ui: FinanceReconUiState = {
    sheet: "statement",
    query: "",
    verdict: "open",
    edited: false,
    documents: "period",
    views: {},
    highlight: null,
  };
  const never = () => false;
  const shown = (sheet: FinanceReconSheetKey, verdict: string) =>
    shownFinanceRows(
      rowsOf(sheet),
      sheet,
      financeReconSheets("BANK", k).find((s) => s.key === sheet)!.columns,
      { ...ui, verdict },
      view,
      never,
      never,
    ).map((r) => r.sourceId ?? r.invoiceId);

  it("lọc theo kết luận; kết luận không có ở sheet thì không lọc", () => {
    expect(shown("statement", "open")).toEqual(["s1", "s2", "s5"]);
    expect(shown("statement", "suggested")).toEqual(["s1", "s5"]);
    expect(shown("invoice", "exempt")).toHaveLength(6);
    expect(shown("bank", "open")).not.toContain("s6");
  });

  it("hàng tổng tách thu và chi, tiền của dòng có nhiều hóa đơn chỉ cộng một lần", () => {
    const draft = [
      ...link("s1", "i1", 3_000_000),
      ...link("s1", "i2", 2_000_000),
    ];
    const columns = financeReconSheets("BANK", k)[0].columns;
    const [total] = financeReconTotals(
      "statement",
      rowsOf("statement", draft),
      columns,
      "Tổng",
    );
    expect(total.cells).toMatchObject({
      moneyIn: 10_000_000,
      moneyOut: 711_000,
      amount: { in: 7_500_000, out: 0 },
      left: { in: 2_500_000, out: 700_000 },
    });
  });

  it("hóa đơn: đã dùng gồm cả phần cấn nơi khác; mã chứng từ trỏ đúng sheet", () => {
    expect(
      rowsOf("out").find((r) => r.invoiceId === "i3")?.cells,
    ).toMatchObject({
      used: 2_500_000,
      left: 500_000,
      usedBy: "BNK-s2, page.usedElsewhere",
    });
    expect(financeLinkTarget(rowOf("statement", "s2"), "invoice")).toEqual({
      sheet: "out",
      rowId: "out:i3",
    });
    expect(financeLinkTarget(rowOf("invoice", "i3"), "statement")).toEqual({
      sheet: "bank",
      rowId: "bank:s2",
    });
  });
});

it("lỗi kiểm tra ghi mã chứng từ thay cho số hàng", () => {
  const draft = link("s1", "i1", 9);
  const diff = toFinanceReconDiff(
    {
      batchId: "b",
      changes: [],
      errors: [{ rowNumber: 1, message: "Vượt số còn lại" }],
      draftKeys: { 1: "link:s1:i1" },
    },
    build(draft),
    k,
  );
  expect(diff.errors[0].message).toBe("BNK-s1 · C26T-i1: Vượt số còn lại");
  expect(diff).not.toHaveProperty("draftKeys");
});
