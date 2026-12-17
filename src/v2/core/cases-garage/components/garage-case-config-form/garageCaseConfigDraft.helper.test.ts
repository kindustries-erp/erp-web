import { describe, expect, it } from "vitest";
import { caseDetail } from "../garage-case-quote/mocks/garageQuote.fixture";
import { CATEGORIES } from "../garage-cases-table/mocks/garageCaseColumns.fixture";
import { attributeDefs } from "../garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import {
  buildGarageCaseConfigPayload,
  createGarageCaseConfigDraft,
  GARAGE_UNMAPPED_CATEGORY,
  garageAttributeOptions,
  isDraftDebtRuleLocked,
  setGarageDraftAttribute,
  type GarageCaseConfigDraft,
} from "./garageCaseConfigDraft.helper";

const options = { categories: CATEGORIES, attributeDefs: attributeDefs() };

const diff = (
  change: Partial<GarageCaseConfigDraft>,
  record = caseDetail(),
) => {
  const base = createGarageCaseConfigDraft(record, options);
  return buildGarageCaseConfigPayload(
    record,
    base,
    { ...base, ...change },
    options,
  );
};

describe("buildGarageCaseConfigPayload", () => {
  it("chưa đổi gì thì body rỗng; chỉ gửi trường đã đổi", () => {
    expect(diff({})).toEqual({});
    expect(diff({ excludeFromReports: true })).toEqual({
      excludeFromReports: true,
    });
    expect(diff({ internalNotes: "Ghi chú mới" })).toEqual({
      internalNotes: "Ghi chú mới",
    });
  });

  it("ghi chú chỉ thêm khoảng trắng thì không tính; xóa trắng gửi null", () => {
    const record = caseDetail({ internalNotes: "cũ" });
    expect(diff({ internalNotes: "cũ  " }, record)).toEqual({});
    expect(diff({ internalNotes: "  " }, record)).toEqual({
      internalNotes: null,
    });
  });

  it("ghi chú sửa chữa: đổi thì gửi bản đã cắt khoảng trắng, xóa trắng gửi null", () => {
    expect(diff({ completionNote: " Thay lọc gió " })).toEqual({
      completionNote: "Thay lọc gió",
    });
    const record = caseDetail({ completionNote: "cũ" });
    expect(diff({ completionNote: "cũ " }, record)).toEqual({});
    expect(diff({ completionNote: "" }, record)).toEqual({
      completionNote: null,
    });
  });

  it("đổi phân loại gửi categoryId; bỏ phân loại gửi cả hai null", () => {
    expect(diff({ categoryId: "c4" })).toEqual({ categoryId: "c4" });
    expect(diff({ categoryId: null })).toEqual({
      categoryId: null,
      classification: null,
    });
  });

  it("mã phân loại chưa có danh mục: giữ nguyên thì không gửi, bỏ thì gửi null", () => {
    const record = caseDetail({ categoryId: null, classification: "MA_LA" });
    expect(createGarageCaseConfigDraft(record, options).categoryId).toBe(
      GARAGE_UNMAPPED_CATEGORY,
    );
    expect(diff({}, record)).toEqual({});
    expect(diff({ categoryId: null }, record)).toEqual({
      categoryId: null,
      classification: null,
    });
  });

  it("xe tài khoản OJ không gửi phân loại; đổi sang OJ thì không gửi cờ công nợ", () => {
    const ojAccount = caseDetail({ accountKey: "OJ" });
    expect(diff({ categoryId: "c4" }, ojAccount)).toEqual({});
    expect(diff({ categoryId: "c2", excludeFromDebt: true })).toEqual({
      categoryId: "c2",
    });
  });

  it("phiếu đang là OJ: cờ công nợ khóa, đổi sang loại khác thì mở khóa", () => {
    const record = caseDetail({
      categoryId: "c2",
      classification: "OJ",
      ojHasInvoice: false,
    });
    const base = createGarageCaseConfigDraft(record, options);
    expect(isDraftDebtRuleLocked(record, base, base, options)).toBe(true);
    expect(
      isDraftDebtRuleLocked(
        record,
        base,
        { ...base, categoryId: "c1" },
        options,
      ),
    ).toBe(false);
    expect(diff({ excludeFromDebt: true }, record)).toEqual({});
  });

  it("thuộc tính: chỉ gửi khóa đã đổi, xóa gửi chuỗi rỗng; ô tick chưa từng lưu coi như không", () => {
    const record = caseDetail({
      customAttributes: { area: "south", due: "2026-11-05" },
    });
    expect(diff({ attributes: { area: "south", due: "" } }, record)).toEqual({
      customAttributes: { due: "" },
    });
    expect(
      diff(
        {
          attributes: { area: "south", due: "2026-11-05", urgent: "false" },
        },
        record,
      ),
    ).toEqual({});
    expect(
      diff(
        { attributes: { area: "south", due: "2026-11-05", urgent: "true" } },
        record,
      ),
    ).toEqual({ customAttributes: { urgent: "true" } });
  });
});

describe("lựa chọn theo cha", () => {
  const defs = () =>
    attributeDefs().map((def) =>
      def.code === "team"
        ? {
            ...def,
            fieldType: "SELECT",
            options: [
              { value: "t-south", label: "Tổ Nam", parentValue: "south" },
              { value: "t-north", label: "Tổ Bắc", parentValue: "north" },
              { value: "t-all", label: "Tổ chung" },
            ],
          }
        : def,
    );
  const byCode = (code: string) => defs().find((def) => def.code === code)!;

  it("chưa chọn cha thì chưa có lựa chọn; chọn rồi thì lọc theo cha", () => {
    expect(garageAttributeOptions(byCode("team"), defs(), {})).toBeNull();
    expect(
      garageAttributeOptions(byCode("team"), defs(), {
        area: "south",
      })?.map((option) => option.value),
    ).toEqual(["t-south", "t-all"]);
  });

  it("đổi cha thì xóa giá trị con không còn hợp lệ, giữ giá trị còn hợp lệ", () => {
    expect(
      setGarageDraftAttribute(
        defs(),
        { area: "south", team: "t-south" },
        "area",
        "north",
      ),
    ).toEqual({ area: "north", team: "" });
    expect(
      setGarageDraftAttribute(
        defs(),
        { area: "south", team: "t-all" },
        "area",
        "north",
      ),
    ).toEqual({ area: "north", team: "t-all" });
  });
});
