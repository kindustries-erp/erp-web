import * as React from "react";
import { garageVoucherContentLabel } from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

/**
 * Hàm đổi nội dung phiếu garage đã lưu ("1. KH thanh toán"...) thành nhãn đầy đủ theo locale.
 * Module cấp cho core phiếu thu chi qua prop `formatContent`; giá trị lưu ở API không đổi.
 */
export function useGarageCashflowContentFormatter() {
  const { t } = useV2Translation();
  return React.useCallback(
    (value: string | null | undefined) => garageVoucherContentLabel(t, value),
    [t],
  );
}
