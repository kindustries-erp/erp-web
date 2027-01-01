import * as React from "react";
import type { V2DateRange } from "@/v2/shared/types/v2-table";
import { currentV2Month } from "@/v2/shared/utils/v2MonthFilter";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";

export enum ReconciliationRangeMode {
  MONTH = "month",
  CUSTOM = "custom",
}

const isWholeMonth = ({ from, to }: V2DateRange) => {
  if (!from) return false;
  const whole = v2MonthRange(from.slice(0, 7));
  return whole.from === from && whole.to === to;
};

/** Khoảng ngày của file đối soát: trọn một tháng hoặc từ ngày đến ngày. */
export function useReconciliationRange(defaults: V2DateRange) {
  const [mode, setMode] = React.useState(() =>
    !defaults.from || isWholeMonth(defaults)
      ? ReconciliationRangeMode.MONTH
      : ReconciliationRangeMode.CUSTOM,
  );
  const [month, setMonth] = React.useState(
    () => defaults.from?.slice(0, 7) || currentV2Month(),
  );
  const [custom, setCustom] = React.useState<V2DateRange>(defaults);

  const changeMode = (key: string) => {
    if (key === mode) return;
    if (key === ReconciliationRangeMode.CUSTOM) {
      // Bắt đầu từ tháng đang chọn để chỉ phải sửa phần cần đổi
      setCustom(v2MonthRange(month));
      setMode(ReconciliationRangeMode.CUSTOM);
    } else setMode(ReconciliationRangeMode.MONTH);
  };

  return {
    mode,
    changeMode,
    month,
    setMonth,
    custom,
    setCustom,
    range:
      mode === ReconciliationRangeMode.MONTH ? v2MonthRange(month) : custom,
  };
}
