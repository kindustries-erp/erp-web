import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export type PayrollText = (
  key: string,
  options?: Record<string, unknown>,
) => string;

/** Chữ của họ tính lương: khóa ngắn, tự thêm `v2.payroll.`. */
export function usePayrollText(): PayrollText {
  const { t } = useV2Translation();
  return React.useCallback(
    (key, options) => t(`v2.payroll.${key}`, options),
    [t],
  );
}
