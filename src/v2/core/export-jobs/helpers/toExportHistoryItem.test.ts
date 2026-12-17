import { describe, expect, it } from "vitest";
import { toExportHistoryItem } from "./toExportHistoryItem";

const labels = {
  allRange: "Tất cả",
  ready: "Sẵn sàng",
  failed: "Lỗi",
  running: (p: number) => `Đang tạo ${p}%`,
};
const base = {
  jobId: "j1",
  fileName: "a.xlsx",
  current: 2,
  total: 4,
  message: "",
  createdAt: "2026-12-03T09:00:00",
  canDownload: false,
};

describe("toExportHistoryItem", () => {
  it("đang chạy hiện phần trăm, không có khoảng ngày thì Tất cả", () => {
    const item = toExportHistoryItem({ ...base, status: "RUNNING" }, labels);
    expect(item.statusLabel).toBe("Đang tạo 50%");
    expect(item.periodLabel).toBe("Tất cả");
    expect(item.createdAt).toBe("03/12/2026 09:00");
  });

  it("xong thì sẵn sàng; lỗi ưu tiên message của API", () => {
    expect(
      toExportHistoryItem(
        {
          ...base,
          status: "COMPLETED",
          dateFrom: "2026-11-01",
          dateTo: "2026-11-30",
        },
        labels,
      ),
    ).toMatchObject({
      statusTone: "ready",
      periodLabel: "01/11/2026 - 30/11/2026",
    });
    expect(
      toExportHistoryItem(
        { ...base, status: "FAILED", message: "Quá 20000 dòng" },
        labels,
      ).statusLabel,
    ).toBe("Quá 20000 dòng");
  });
});
