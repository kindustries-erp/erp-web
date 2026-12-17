import { describe, expect, it } from "vitest";
import { buildChipTooltip } from "./TabBarChipTooltip.helper";

describe("buildChipTooltip", () => {
  it("tiêu đề là tên tab kèm số phiếu, dòng lấy từ metric đầy đủ", () => {
    expect(
      buildChipTooltip({
        label: "Phiếu dịch vụ",
        badgeCount: 1234,
        badgeCountSuffix: "phiếu",
        metrics: [
          {
            value: "1.2 tỷ",
            fullValue: "1.234.567.890 ₫",
            tooltip: "Đang làm",
          },
          { label: "Xe", value: "3 xe" },
          { value: null },
        ],
      }),
    ).toEqual({
      title: "Phiếu dịch vụ (1.234 phiếu)",
      rows: [
        { label: "Đang làm", value: "1.234.567.890 ₫" },
        { label: "Xe", value: "3 xe" },
      ],
    });
  });

  it("tooltipRows thay các dòng suy từ metric", () => {
    const tooltipRows = [{ label: "Công nợ" }, { label: "Còn", value: "5 ₫" }];
    expect(
      buildChipTooltip({
        label: "Tổng quan",
        metrics: [{ value: "1" }],
        tooltipRows,
      })?.rows,
    ).toEqual(tooltipRows);
  });

  it("chip không số liệu thì không gắn tooltip", () => {
    expect(buildChipTooltip({ label: "Trống" })).toBeNull();
  });

  it("chip chỉ có badge vẫn có tooltip", () => {
    expect(buildChipTooltip({ label: "Tiếp nhận xe", badgeCount: 0 })).toEqual({
      title: "Tiếp nhận xe (0)",
      rows: [],
    });
  });
});
