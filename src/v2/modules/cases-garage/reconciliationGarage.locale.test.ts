import { describe, expect, it } from "vitest";

import { reconciliationGarageLocale } from "./reconciliationGarage.locale";

const keys = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
    : [prefix.slice(0, -1)];

describe("reconciliationGarageLocale", () => {
  it("VI và EN có cùng bộ key", () => {
    expect(keys(reconciliationGarageLocale.en).sort()).toEqual(
      keys(reconciliationGarageLocale.vi).sort(),
    );
  });

  it("hướng dẫn tải file nói rõ sheet làm việc, cách tạo phiếu mới và sheet tham khảo", () => {
    const { hint } = reconciliationGarageLocale.vi.export;
    expect(hint).toContain("Sheet Đối soát là nơi làm việc");
    expect(hint).toContain("để trống Mã thu chi");
    expect(hint).toContain("chỉ để tham khảo");
    expect(reconciliationGarageLocale.en.export.hint).toContain(
      "for reference",
    );
  });

  it("dòng xem trước của sheet Đối soát có nhãn sheet và nhãn ô", () => {
    const { sheets, cells } = reconciliationGarageLocale.vi.review;
    expect(sheets.WORK).toBe("Đối soát");
    expect(cells.category).toBe("Hạng mục");
    expect(cells.debtAmount).toBe("Phải thu / phải trả");
  });
});
