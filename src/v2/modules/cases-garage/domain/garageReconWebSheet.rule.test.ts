import { describe, expect, it } from "vitest";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import { computeGarageRecon } from "./garageReconWebCalc.rule";
import {
  filterByVerdict,
  linkTarget,
  sheetTotals,
  toGridColumns,
  verdictBadge,
  visibleSheets,
} from "./garageReconWebSheet.rule";

const computed = computeGarageRecon(view, []);
const columns = toGridColumns(
  "work",
  view.sheets[0].columns,
  true,
  (c) => c.header,
);
const labels = { in: "Tổng thu", out: "Tổng chi", all: "Tổng" };

describe("garageReconWebSheet.rule", () => {
  it("bỏ cột ẩn, ghim năm cột đầu ở màn rộng và hai cột ở màn hẹp", () => {
    expect(columns.some((c) => c.key === "rowKey")).toBe(false);
    expect(columns.filter((c) => c.pinned).map((c) => c.key)).toEqual([
      "stt",
      "caseCode",
      "category",
      "party",
      "verdict",
    ]);
    const narrow = toGridColumns("work", view.sheets[0].columns, false, String);
    expect(narrow.filter((c) => c.pinned)).toHaveLength(2);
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

  it("tổng thu, tổng chi của sheet Đối soát", () => {
    const [income, expense] = sheetTotals(
      "work",
      computed.work!,
      columns,
      labels,
    );
    expect(income.cells).toMatchObject({ amount: 11_000_000, cash: 5_200_000 });
    expect(expense.cells).toMatchObject({ amount: 3_300_000, cash: 500_000 });
  });

  it("mã chứng từ trỏ sang đúng sheet", () => {
    expect(linkTarget(computed, "invoiceCode", "K26-9")?.sheet).toBe("in");
    expect(linkTarget(computed, "caseCode", "PDV-2")).toEqual({
      sheet: "info",
      rowId: "PDV-2",
    });
    expect(linkTarget(computed, "usedBy", "Chưa gắn")).toBeNull();
  });

  it("màu nhãn Kết luận", () => {
    expect(verdictBadge("Khớp")).toBe("success");
    expect(verdictBadge("Chưa có công nợ")).toBe("secondary");
    expect(verdictBadge("Còn phải thu. ")).toBe("warning");
  });
});
