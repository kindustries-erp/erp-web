import { describe, expect, it } from "vitest";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import { computeGarageRecon } from "./garageReconWebCalc.rule";
import { splitFlowCells } from "./garageReconWebFlow.rule";
import {
  filterByVerdict,
  hasDocumentScope,
  linkTarget,
  newestDocuments,
  scopeDocuments,
  sheetTotals,
  shownRecords,
  toGridColumns,
  verdictBadge,
  visibleSheets,
} from "./garageReconWebSheet.rule";

const computed = computeGarageRecon(view, []);
const columns = toGridColumns("work", view.sheets[0].columns, (c) => c.header);
const shown = splitFlowCells(computed);

describe("garageReconWebSheet.rule", () => {
  it("bỏ cột ẩn, ghim STT và mã phiếu", () => {
    expect(columns.some((c) => c.key === "rowKey")).toBe(false);
    expect(columns.filter((c) => c.pinned).map((c) => c.key)).toEqual([
      "stt",
      "caseCode",
    ]);
  });

  it("không có quyền hóa đơn, sao kê, sổ quỹ thì ẩn sheet", () => {
    const access = { invoices: false, bank: false, cash: false };
    expect(visibleSheets({ ...view, access }).map((s) => s.key)).toEqual([
      "work",
      "info",
      "cash",
    ]);
  });

  it("lọc chưa khớp giữ cả hàng sau trong nhóm và hàng đang điền", () => {
    const stt = (keep: string[]) =>
      filterByVerdict(computed.work!, "open", (id) => keep.includes(id)).map(
        (r) => r.cells.stt,
      );
    expect(stt([])).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(stt([view.rowIds[7]])).toContain(8);
    expect(filterByVerdict(computed.work!, "matched", () => false)).toEqual([]);
  });

  it("một hàng tổng: cột tách ghi một số, cột chung ghi cả thu và chi", () => {
    const totals = sheetTotals("work", shown.work!, columns, "Tổng");
    expect(totals).toHaveLength(1);
    expect(totals[0].cells).toMatchObject({
      amountIn: 11_000_000,
      amountOut: 3_300_000,
      cash: { in: 5_200_000, out: 500_000 },
    });
    expect(totals[0].cells).not.toHaveProperty("amount");
  });

  it("tách cột không làm lệch số: mỗi hàng đúng một bên, tổng bằng cột gốc", () => {
    for (const sheet of ["work", "cash"] as const) {
      for (const [i, r] of shown[sheet]!.entries()) {
        const { amount } = computed[sheet]![i].cells;
        const sides = [r.cells.amountIn, r.cells.amountOut];
        expect(sides.filter((v) => v !== null)).toEqual(
          amount === null ? [] : [amount],
        );
      }
    }
  });

  it("Chênh lệch đứng ngay sau Phải trả: thu dương, chi âm, tổng là số ròng", () => {
    const at = columns.findIndex((c) => c.key === "amountOut");
    expect(columns[at + 1]).toMatchObject({ key: "amountDiff", signed: true });
    for (const { cells } of shown.work!) {
      const net = Number(cells.amountIn ?? 0) - Number(cells.amountOut ?? 0);
      expect(cells.amountDiff).toBe(cells.amount === null ? null : net);
    }
    const [{ cells }] = sheetTotals("work", shown.work!, columns, "Tổng");
    expect(cells.amountDiff).toBe(
      Number(cells.amountIn) - Number(cells.amountOut),
    );
  });

  it("lọc hàng đã sửa: bỏ qua bộ lọc kết luận", () => {
    const ui = {
      query: "",
      verdict: "matched",
      views: {},
      edited: true,
    } as const;
    const rows = shownRecords(
      "work",
      shown.work!,
      columns,
      ui,
      (id) => id === view.rowIds[5],
    );
    expect(rows.map((r) => r.id)).toEqual([view.rowIds[5]]);
  });

  it("mã chứng từ trỏ sang đúng sheet", () => {
    expect(linkTarget(computed, "invoiceCode", "K26-9")?.sheet).toBe("in");
    expect(linkTarget(computed, "caseCode", "PDV-2")).toEqual({
      sheet: "info",
      rowId: "PDV-2",
    });
    expect(linkTarget(computed, "usedBy", "Chưa gắn")).toBeNull();
  });

  it("phiếu đang dùng kèm phiếu ngoài kỳ thì mở phiếu trong kỳ", () => {
    expect(linkTarget(computed, "usedBy", "PDV-2, PDV-90")?.sheet).toBe("work");
  });

  it("Trong kỳ chỉ giữ chứng từ có ngày trong kỳ; đối soát riêng phiếu thì không có lựa chọn", () => {
    const rows = ["2026-11-30", "2026-12-15"].map((date) => ({
      ...computed.bank![0],
      cells: { date },
    }));
    const period = { ...view, dateFrom: "2026-12-01", dateTo: "2026-12-31" };
    expect(scopeDocuments(period, "bank", rows, "period")).toEqual([rows[1]]);
    expect(scopeDocuments(period, "bank", rows, "year")).toHaveLength(2);
    expect(hasDocumentScope(period, "work")).toBe(false);
    expect(hasDocumentScope({ ...period, documents: null }, "bank")).toBe(
      false,
    );
  });

  it("màu nhãn Kết luận", () => {
    expect(verdictBadge("Khớp")).toBe("success");
    expect(verdictBadge("Chưa có công nợ")).toBe("secondary");
    expect(verdictBadge("Còn phải thu. ")).toBe("warning");
  });

  it("sheet Đối soát: cột điền liền nhau sau STT, ghi chú riêng ẩn sẵn", () => {
    const fills = columns.map((c) => (c.tone === "fill" ? "x" : "."));
    expect(fills.join("")).toMatch(/^\.x+\.+$/);
    const memo = {
      key: "memo",
      header: "Ghi chú riêng",
      width: 10,
      format: "text" as const,
    };
    const all = toGridColumns(
      "work",
      [...view.sheets[0].columns, memo],
      (c) => c.header,
    );
    expect(all.filter((c) => c.hiddenByDefault)).toEqual([
      expect.objectContaining({ key: "memo", draftOnly: true }),
    ]);
  });

  it("hóa đơn, sao kê mới nhất trước; sheet Đối soát giữ thứ tự phiếu", () => {
    const sorted = newestDocuments(computed);
    for (const sheet of ["out", "in", "bank"] as const) {
      const dates = (sorted[sheet] ?? []).map((r) => String(r.cells.date));
      expect(dates).toEqual([...dates].sort().reverse());
    }
    expect(sorted.work).toBe(computed.work);
  });
});
