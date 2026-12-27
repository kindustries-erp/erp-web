import type { Chart, ChartEvent } from "chart.js";

/**
 * Chuỗi của đúng cột được bấm. Biểu đồ bắt sự kiện theo cả tháng (`mode: index`) nên chỉ số
 * trong `onBarClick` luôn là chuỗi đầu; bấm vào khoảng trống của tháng thì trả `fallback`.
 */
export const clickedDatasetIndex = (
  event: ChartEvent & { chart?: Chart },
  fallback = 0,
): number => {
  if (!event?.chart || !event.native) return fallback;
  const [hit] = event.chart.getElementsAtEventForMode(
    event.native,
    "nearest",
    { intersect: true },
    true,
  );
  return hit?.datasetIndex ?? fallback;
};
