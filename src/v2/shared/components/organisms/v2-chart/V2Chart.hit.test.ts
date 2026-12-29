import { describe, expect, it, vi } from "vitest";
import { clickedDatasetIndex } from "./V2Chart.hit";

const event = (hits: { datasetIndex: number }[]) =>
  ({
    native: new Event("click"),
    chart: { getElementsAtEventForMode: vi.fn(() => hits) },
  }) as unknown as Parameters<typeof clickedDatasetIndex>[0];

describe("clickedDatasetIndex", () => {
  it("trả chuỗi của cột bị bấm, bấm chỗ trống thì trả mặc định", () => {
    expect(clickedDatasetIndex(event([{ datasetIndex: 1 }]))).toBe(1);
    expect(clickedDatasetIndex(event([]))).toBe(0);
  });
});
