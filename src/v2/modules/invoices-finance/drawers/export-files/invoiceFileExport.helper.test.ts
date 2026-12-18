import { describe, expect, it } from "vitest";
import { buildZipFileName, pickFileTypes } from "./invoiceFileExport.helper";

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
});
