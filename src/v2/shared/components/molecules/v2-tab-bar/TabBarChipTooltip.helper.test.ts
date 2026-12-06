import { describe, expect, it } from "vitest";
import { buildChipTooltipLines } from "./TabBarChipTooltip.helper";

describe("buildChipTooltipLines", () => {
  it("gom tên tab kèm số phiếu rồi từng metric đầy đủ", () => {
    const lines = buildChipTooltipLines({
      label: "Phiếu dịch vụ",
      badgeCount: 1234,
      badgeCountSuffix: "phiếu",
      metrics: [
        { value: "1.2 tỷ", fullValue: "1.234.567.890 ₫", tooltip: "Đang làm" },
        { value: "3 xe", tooltip: "Xe" },
      ],
    });
    expect(lines).toEqual([
      "Phiếu dịch vụ (1.234 phiếu)",
      "Đang làm: 1.234.567.890 ₫",
      "Xe: 3 xe",
    ]);
  });

  it("dùng label làm tên metric khi thiếu tooltip và bỏ metric không có chữ", () => {
    const lines = buildChipTooltipLines({
      label: "Tổng quan",
      metrics: [{ label: "Tồn", value: "95 sp" }, { value: null }],
    });
    expect(lines).toEqual(["Tổng quan", "Tồn: 95 sp"]);
  });

  it("chip không số liệu trả về mảng rỗng, không gắn tooltip", () => {
    expect(buildChipTooltipLines({ label: "Trống" })).toEqual([]);
  });

  it("chip chỉ có badge vẫn có tooltip", () => {
    expect(
      buildChipTooltipLines({ label: "Tiếp nhận xe", badgeCount: 0 }),
    ).toEqual(["Tiếp nhận xe (0)"]);
  });
});
