import * as React from "react";
import { useV2TabPanelIsActive } from "@/v2/shared/components/molecules/v2-tab-panel";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import {
  currentV2Period,
  resolveV2Period,
  v2PeriodUnit,
} from "@/v2/shared/utils/v2Period";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

/** Tham số URL giữ kỳ; khai trong `sharedParams` của mọi tab dùng `useV2PeriodBar`. */
export const V2_PERIOD_PARAM = "period";

/**
 * Kỳ đang xem, giữ ở `?period=` (mặc định tháng này) và khoảng ngày tương ứng.
 * Tab đang ẩn giữ kỳ cũ, không tải lại theo URL của tab khác.
 */
export function useV2PeriodBar() {
  const isActive = useV2TabPanelIsActive();
  const raw = useV2SearchParams().get(V2_PERIOD_PARAM);
  const fromUrl = raw && v2PeriodUnit(raw) ? raw : currentV2Period("month");
  const last = React.useRef(fromUrl);
  if (isActive) last.current = fromUrl;
  const period = last.current;

  const setPeriod = React.useCallback(
    (value: string) =>
      updateV2SearchParams((search) => search.set(V2_PERIOD_PARAM, value)),
    [],
  );
  const range = React.useMemo(() => resolveV2Period(period), [period]);

  return { period, setPeriod, range };
}
