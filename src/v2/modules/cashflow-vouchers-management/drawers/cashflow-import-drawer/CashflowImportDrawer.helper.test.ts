import { describe, expect, it } from "vitest";
import {
  CASHFLOW_IMPORT_TEMPLATE_ROWS,
  hasImportTemplate,
  mergeImportFiles,
  resolveImportBranchId,
} from "./CashflowImportDrawer.helper";

const f = (name: string, size = 1) =>
  new File([new Uint8Array(size)], name, { type: "text/csv" });

describe("mergeImportFiles", () => {
  it("bỏ tệp trùng tên và dung lượng, tối đa 5 tệp", () => {
    const merged = mergeImportFiles(
      [f("a.csv"), f("b.csv")],
      [f("a.csv"), f("c.csv"), f("d.csv"), f("e.csv"), f("g.csv")],
    );
    expect(merged.map((x) => x.name)).toEqual([
      "a.csv",
      "b.csv",
      "c.csv",
      "d.csv",
      "e.csv",
    ]);
  });
});

describe("hasImportTemplate", () => {
  it("chỉ sổ quỹ có template mẫu", () => {
    expect(hasImportTemplate("CASH")).toBe(true);
    expect(hasImportTemplate("BANK")).toBe(false);
  });
});

describe("CASHFLOW_IMPORT_TEMPLATE_ROWS", () => {
  const header = CASHFLOW_IMPORT_TEMPLATE_ROWS[0].map((h) =>
    String(h).toLowerCase(),
  );
  it("tiêu đề có STT và Ngày giao dịch để parser nhận ra dòng tiêu đề", () => {
    expect(header).toContain("stt");
    expect(header).toContain("ngày giao dịch");
  });
  it("không có cột chứa 'chi' ngoài cột Chi (parser nhận nhầm 'tham chiếu')", () => {
    expect(header.filter((h) => h.includes("chi"))).toEqual(["chi"]);
  });
});

describe("resolveImportBranchId", () => {
  it("lấy chi nhánh của tài khoản, không có thì undefined", () => {
    expect(resolveImportBranchId({ branchId: "b1" })).toBe("b1");
    expect(resolveImportBranchId({ branchId: null })).toBeUndefined();
    expect(resolveImportBranchId(undefined)).toBeUndefined();
  });
});
