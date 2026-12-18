import { describe, expect, it } from "vitest";
import {
  CASHFLOW_IMPORT_ACCEPT,
  lastUploadText,
  mergeImportFiles,
  resolveImportBranchId,
  templateFileName,
} from "./CashflowImportDrawer.helper";

const f = (name: string, size = 1) =>
  new File([new Uint8Array(size)], name, { type: "text/csv" });

describe("mergeImportFiles", () => {
  it("chọn lại tệp cùng tên thì dùng nội dung mới, dù dung lượng không đổi", () => {
    const fixed = f("a.csv");
    const merged = mergeImportFiles([f("a.csv"), f("b.csv")], [fixed]);
    expect(merged).toHaveLength(2);
    expect(merged[0]).toBe(fixed);
  });

  it("không lặp tệp cùng tên, tối đa 5 tệp", () => {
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

describe("lastUploadText", () => {
  const t = (key: string, o?: Record<string, unknown>) =>
    `${key.split(".").pop()} ${JSON.stringify(o ?? {})}`;
  it("hiện ngày import cuối và ngày sao kê tới, theo giờ VN", () => {
    const text = lastUploadText(
      {
        id: "a",
        name: "Quỹ",
        lastUploadDate: "2026-12-01T18:00:00.000Z",
        lastStatementDate: "2026-11-30T02:00:00.000Z",
      },
      t,
    );
    expect(text).toBe(
      'lastUpload {"upload":"02/12/2026","statement":"30/11/2026"}',
    );
  });
  it("chưa import thì nói rõ", () => {
    expect(lastUploadText({ id: "a", name: "Quỹ" }, t)).toBe("never {}");
  });
});

describe("file mẫu và định dạng nhận", () => {
  it("tên file mẫu theo tài khoản, không có ký tự cấm", () => {
    expect(
      templateFileName({
        id: "a",
        bankCode: "VCB",
        accountNumber: "0071",
        accountName: "X",
      }),
    ).toBe("Mau_import_sao_ke_VCB_0071.xlsx");
    expect(templateFileName({ id: "b", name: "Quỹ 1/2" })).toBe(
      "Mau_import_sao_ke_Quỹ_1_2.xlsx",
    );
  });
  it("không nhận .xls vì API từ chối", () => {
    expect(CASHFLOW_IMPORT_ACCEPT).toEqual([".xlsx", ".csv"]);
  });
});

describe("resolveImportBranchId", () => {
  it("lấy chi nhánh của tài khoản, không có thì undefined", () => {
    expect(resolveImportBranchId({ branchId: "b1" })).toBe("b1");
    expect(resolveImportBranchId({ branchId: null })).toBeUndefined();
    expect(resolveImportBranchId(undefined)).toBeUndefined();
  });
});
