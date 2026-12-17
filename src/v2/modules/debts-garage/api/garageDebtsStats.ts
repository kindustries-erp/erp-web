import { useQuery } from "@tanstack/react-query";
import { DEBT_AGING_HORIZONS, type DebtAnalytics } from "@/v2/core/debts";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { V2StatsResponse } from "@/v2/shared/types";
import { DEBTS_GARAGE_BASE } from "./debtsGarageApi";
import { debtsGarageKeys } from "./queries/debtsGarageKeys";

export type GarageDebtsStats = Pick<DebtAnalytics, "summary" | "timeHorizons">;

/** Đổi khung stats chung sang số liệu chip công nợ (tổng hợp và 5 mốc tuổi nợ). */
export function toGarageDebtsStats({
  groups,
  metrics,
}: V2StatsResponse): GarageDebtsStats {
  const timeHorizons = Object.fromEntries(
    DEBT_AGING_HORIZONS.map((key) => {
      const receivable = groups.agingReceivable?.[key] ?? 0;
      const payable = groups.agingPayable?.[key] ?? 0;
      return [key, { receivable, payable, net: receivable - payable }];
    }),
  );
  return {
    summary: metrics as unknown as DebtAnalytics["summary"],
    // Chip chỉ đọc 5 mốc trong `DEBT_AGING_HORIZONS`.
    timeHorizons: timeHorizons as unknown as DebtAnalytics["timeHorizons"],
  };
}

export const debtsStatsKey = [...debtsGarageKeys.all, "stats"] as const;

/** Số liệu chip Phải thu, Phải trả (`GET stats`). Khóa nằm dưới gốc công nợ nên tự làm mới. */
export const useDebtsStatsQuery = (enabled = true) =>
  useQuery({
    queryKey: debtsStatsKey,
    queryFn: async () =>
      toGarageDebtsStats(
        (await v2HttpClient.get<V2StatsResponse>(`${DEBTS_GARAGE_BASE}/stats`))
          .data,
      ),
    staleTime: 30_000,
    enabled,
  });
