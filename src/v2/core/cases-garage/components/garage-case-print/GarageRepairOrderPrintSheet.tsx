import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../cases";
import { buildGarageRepairQuotePrint } from "./garageCasePrint.helper";
import { QUOTE_PAGE_CSS, QUOTE_SHEET } from "./garageRepairQuotePrint.style";
import { GarageRepairOrderPrintLines } from "./GarageRepairOrderPrintLines";
import { GarageRepairQuotePrintHeading } from "./GarageRepairQuotePrintHeading";
import { GarageRepairQuotePrintInfo } from "./GarageRepairQuotePrintInfo";
import "./garageCasePrint.locale";

export interface GarageRepairOrderPrintSheetProps {
  record: GarageCaseDetail;
}

/**
 * Bản in A4 "Lệnh sửa chữa" giao xưởng, dùng với `react-to-print`. Mọi loại xe cùng một mẫu, luôn lấy hạng mục
 * thực làm, không in giá và không có đầu công ty.
 */
export const GarageRepairOrderPrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageRepairOrderPrintSheetProps
>(({ record }, ref) => {
  const { t } = useV2Translation();
  const { party, services, parts } = buildGarageRepairQuotePrint(record);
  return (
    <div
      ref={ref}
      data-testid="garage-repair-order-print-sheet"
      className={QUOTE_SHEET}
    >
      <style>{QUOTE_PAGE_CSS}</style>
      <GarageRepairQuotePrintHeading
        title={t("v2.garageCasePrint.order.title", "Lệnh sửa chữa")}
        party={party}
      />
      <GarageRepairQuotePrintInfo party={party} repairOrder />
      <div className="mt-[7.2pt]">
        <GarageRepairOrderPrintLines services={services} parts={parts} />
      </div>
    </div>
  );
});
GarageRepairOrderPrintSheet.displayName = "GarageRepairOrderPrintSheet";
