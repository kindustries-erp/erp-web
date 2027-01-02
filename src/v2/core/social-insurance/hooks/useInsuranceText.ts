import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export type InsuranceText = (
  key: string,
  options?: Record<string, unknown>,
) => string;

/** Chữ của họ BHXH: khóa ngắn, tự thêm `v2.socialInsurance.`. */
export function useInsuranceText(): InsuranceText {
  const { t } = useV2Translation();
  return React.useCallback(
    (key, options) => t(`v2.socialInsurance.${key}`, options),
    [t],
  );
}
