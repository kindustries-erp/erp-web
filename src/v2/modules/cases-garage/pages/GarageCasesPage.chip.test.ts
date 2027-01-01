import { describe, expect, it } from "vitest";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import { groupedTooltip, withChipStats } from "./GarageCasesPage.chip";

const metrics = [{ value: "1", fullValue: "1 xe", tooltip: "Xe" }];
const tab: V2ModuleTab<GarageCaseListItem> = {
  key: "cases",
  label: "Phiếu",
  kind: "dashboard",
  content: null,
};

describe("GarageCasesPage.chip", () => {
  it("tạo tooltip có tiêu đề nhóm với giá trị đầy đủ", () => {
    const [heading, row] = groupedTooltip("Trong tháng", metrics);
    expect(heading).toEqual({ label: "Trong tháng" });
    expect(row).toMatchObject({ label: "Xe", value: "1 xe" });
  });

  it("không có badge thì giữ nguyên tab", () => {
    expect(withChipStats(tab, undefined, metrics, "H")).toBe(tab);
  });

  it("gắn số đếm, metric và tooltip vào chip", () => {
    const result = withChipStats(tab, { count: 3, suffix: "xe" }, metrics, "H");
    expect(result).toMatchObject({
      badgeCount: 3,
      badgeCountSuffix: "xe",
      metrics,
    });
    expect(result.tooltipRows).toHaveLength(2);
  });

  it("chip chỉ có số đếm vẫn có tooltip nói rõ đang đếm gì", () => {
    const result = withChipStats(
      tab,
      { count: 3, suffix: "xe" },
      undefined,
      "Xe đang chờ",
    );
    expect(result.tooltipRows).toEqual([{ label: "Xe đang chờ" }]);
  });
});
