import * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowMoneySource } from "../../../domain/types/cashflowOverview.types";

export interface CashflowUnclassifiedBannerProps {
  count: number;
  total: number;
  sources: CashflowMoneySource[];
  onOpen: (source: CashflowMoneySource) => void;
}

/** Nhắc số giao dịch chưa chọn mục đích, kèm nút lọc theo từng nguồn tiền. */
export const CashflowUnclassifiedBanner: React.FC<
  CashflowUnclassifiedBannerProps
> = ({ count, total, sources, onOpen }) => {
  const { t } = useV2Translation();
  const o = "v2.cashflowVouchers.overview";
  if (count === 0) return null;

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
      <V2AlertBanner
        tone={V2AlertBannerTone.WARNING}
        className="min-w-0 flex-1 p-3"
      >
        {t(`${o}.unclassifiedBanner`, { count, total })}
      </V2AlertBanner>
      <div className="flex flex-wrap gap-2">
        {sources.map((source) => (
          <V2Button
            key={source}
            type="button"
            variant="outline"
            className="min-h-11 flex-1 sm:min-h-9 lg:flex-none"
            onClick={() => onOpen(source)}
          >
            {t(`${o}.classifyIn`, { source: t(`${o}.source.${source}`) })}
          </V2Button>
        ))}
      </div>
    </div>
  );
};
