import { beforeEach, describe, it, expect } from "vitest";
import {
  DEFAULT_GARAGE_CASES_EXPORT_COLUMNS,
  GARAGE_CASES_EXPORT_COLUMNS_STORAGE_KEY,
  loadSavedGarageCasesExportColumns,
  saveGarageCasesExportColumns,
} from "../garageCasesExportColumns";

const LEGACY_KEY = "garage_cases_export_columns_v1";
const PREVIOUS_KEY = "garage_cases_export_columns_v2";
const COMMISSION_KEYS = ["hhMoiGioi", "hhGiamDinh", "hhChung"];

describe("garageCasesExportColumns: lưu lựa chọn cột", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("không có lựa chọn đã lưu thì dùng mặc định có VAT", () => {
    expect(loadSavedGarageCasesExportColumns()).toEqual(
      DEFAULT_GARAGE_CASES_EXPORT_COLUMNS,
    );
  });

  it("chuyển v1: chèn vatAmount trước doanhThu và cột hoa hồng ở cuối, lưu v3", () => {
    localStorage.setItem(
      LEGACY_KEY,
      JSON.stringify(["soChungTu", "doanhThu", "chiPhi"]),
    );
    const expected = [
      "soChungTu",
      "vatAmount",
      "doanhThu",
      "chiPhi",
      "phaiThuChuaPhanBen",
      ...COMMISSION_KEYS,
    ];

    expect(loadSavedGarageCasesExportColumns()).toEqual(expected);
    expect(
      JSON.parse(
        localStorage.getItem(GARAGE_CASES_EXPORT_COLUMNS_STORAGE_KEY) ?? "[]",
      ),
    ).toEqual(expected);
  });

  it("chuyển v2: chèn cột hoa hồng ngay sau cột neo, không chèn lại VAT đã bỏ tick", () => {
    localStorage.setItem(
      PREVIOUS_KEY,
      JSON.stringify(["phaiThuKhachHang", "chiPhiPhuTung", "doanhThu"]),
    );

    expect(loadSavedGarageCasesExportColumns()).toEqual([
      "phaiThuKhachHang",
      "phaiThuChuaPhanBen",
      "chiPhiPhuTung",
      ...COMMISSION_KEYS,
      "doanhThu",
    ]);
  });

  it("v1 đã có vatAmount thì không chèn thêm lần nữa", () => {
    localStorage.setItem(LEGACY_KEY, JSON.stringify(["vatAmount", "doanhThu"]));

    expect(
      loadSavedGarageCasesExportColumns().filter((k) => k === "vatAmount"),
    ).toHaveLength(1);
  });

  it("đã có v3 thì đọc v3 và không chèn lại cột người dùng đã bỏ tick", () => {
    saveGarageCasesExportColumns(["soChungTu", "doanhThu"]);
    localStorage.setItem(PREVIOUS_KEY, JSON.stringify(["soChungTu"]));

    expect(loadSavedGarageCasesExportColumns()).toEqual([
      "soChungTu",
      "doanhThu",
    ]);
  });

  it("dữ liệu v1 hỏng thì dùng mặc định", () => {
    localStorage.setItem(LEGACY_KEY, "{không phải json");

    expect(loadSavedGarageCasesExportColumns()).toEqual(
      DEFAULT_GARAGE_CASES_EXPORT_COLUMNS,
    );
  });
});
