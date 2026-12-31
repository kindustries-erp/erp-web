import * as React from "react";
import {
  V2DateRangePicker,
  V2MonthPicker,
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import {
  ReconciliationRangeMode,
  type useReconciliationRange,
} from "./ReconciliationFileStep.hook";

export interface ReconciliationRangeFieldProps {
  state: ReturnType<typeof useReconciliationRange>;
  /** Ô chọn đứng giữa hai nút và ô thời gian, ví dụ tài khoản. */
  children?: React.ReactNode;
}

/** Chọn phạm vi file: Theo tháng (lưới 12 tháng) hoặc Tùy chỉnh (từ ngày đến ngày). Đặt trong hàng flex. */
export const ReconciliationRangeField: React.FC<
  ReconciliationRangeFieldProps
> = ({ state, children }) => {
  const k = useReconciliationText();
  return (
    <>
      <div className="w-fit shrink-0">
        <V2TabBar
          variant={V2TabBarVariant.SUB}
          ariaLabel={k("export.rangeMode")}
          activeTabKey={state.mode}
          onTabChange={state.changeMode}
          data-testid="reconciliation-range-mode"
          tabs={[
            { key: ReconciliationRangeMode.MONTH, label: k("export.byMonth") },
            { key: ReconciliationRangeMode.CUSTOM, label: k("export.custom") },
          ]}
          className="pb-0"
        />
      </div>
      {children}
      <div className="min-w-0 md:min-w-60 md:flex-1">
        {state.mode === ReconciliationRangeMode.MONTH ? (
          <V2MonthPicker
            aria-label={k("export.month")}
            value={state.month}
            onValueChange={state.setMonth}
          />
        ) : (
          <V2DateRangePicker
            aria-label={k("export.range")}
            value={state.custom}
            onValueChange={state.setCustom}
          />
        )}
      </div>
    </>
  );
};
ReconciliationRangeField.displayName = "ReconciliationRangeField";
