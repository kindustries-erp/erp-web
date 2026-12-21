import { describe, expect, it } from "vitest";
import {
  buildZipFileName,
  buildZipRequest,
  pickFileTypes,
  toMegabytes,
} from "./invoiceFileExport.helper";

describe("invoiceFileExport.helper", () => {
  it("lấy loại file đang bật", () => {
    expect(pickFileTypes({ pdf: true, xml: true })).toEqual(["pdf", "xml"]);
    expect(pickFileTypes({ pdf: false, xml: true })).toEqual(["xml"]);
    expect(pickFileTypes({ pdf: false, xml: false })).toEqual([]);
  });

  it("đặt tên ZIP theo chiều và phạm vi", () => {
    const base = { dateFrom: "2026-12-01", dateTo: "2026-12-31", count: 3 };
    expect(
      buildZipFileName({ ...base, direction: "IN", scope: "selected" }),
    ).toBe("hoa_don_mua_vao_3_hd.zip");
    expect(
      buildZipFileName({ ...base, direction: "OUT", scope: "range" }),
    ).toBe("hoa_don_ban_ra_2026-12-01_2026-12-31.zip");
  });

  it("body ZIP: theo dòng đang chọn hoặc theo kỳ; thiếu điều kiện thì null", () => {
    const base = {
      direction: "IN" as const,
      ids: ["a"],
      types: ["pdf" as const],
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    };
    expect(buildZipRequest({ ...base, scope: "selected" })).toEqual({
      types: ["pdf"],
      ids: ["a"],
    });
    expect(buildZipRequest({ ...base, scope: "range" })).toEqual({
      types: ["pdf"],
      direction: "IN",
      date_from: "2026-12-01",
      date_to: "2026-12-31",
    });
    expect(buildZipRequest({ ...base, scope: "range", types: [] })).toBeNull();
    expect(buildZipRequest({ ...base, scope: "range", dateTo: "" })).toBeNull();
    expect(buildZipRequest({ ...base, scope: "selected", ids: [] })).toBeNull();
  });

  it("đổi byte sang MB", () => {
    expect(toMegabytes(24_044_095)).toBe("22,9");
    expect(toMegabytes(10)).toBe("0,1");
  });
});
