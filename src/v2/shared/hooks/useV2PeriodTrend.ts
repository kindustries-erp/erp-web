import { useCallback } from "react";
import type { V2StatTrend } from "@/v2/shared/components/molecules/v2-stat-card";
import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import { useV2Translation } from "./useV2Translation";

const shortDate = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

export interface V2TrendOptions {
  /** Tăng không hẳn là tốt (mua vào, tiền chi): chỉ ghi phần trăm, không tô xanh đỏ. */
  neutral?: boolean;
}

/** Dòng so sánh kỳ trước cho `V2StatCard`; kỳ trước không có số thì ghi rõ thay vì chia cho 0. */
export function useV2PeriodTrend(range: V2PeriodRange) {
  const { t } = useV2Translation();
  const { compareFrom, compareTo } = range;
  return useCallback(
    (
      current: number,
      previous: number | null | undefined,
      { neutral = false }: V2TrendOptions = {},
    ): V2StatTrend => {
      if (!previous) {
        return { direction: "flat", label: t("v2.periodBar.noCompare") };
      }
      const change = ((current - previous) / Math.abs(previous)) * 100;
      const percent = Math.abs(change).toLocaleString("vi-VN", {
        maximumFractionDigits: 1,
      });
      const mark = change > 0 ? "▲ +" : change < 0 ? "▼ −" : "";
      const direction = change > 0 ? "up" : change < 0 ? "down" : "flat";
      return {
        direction: neutral ? "flat" : direction,
        label: t("v2.periodBar.compare", {
          percent: `${mark}${percent}%`,
          from: shortDate(compareFrom),
          to: shortDate(compareTo),
        }),
      };
    },
    [t, compareFrom, compareTo],
  );
}
