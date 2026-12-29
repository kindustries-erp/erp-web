import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { buildGarageInsuranceSettlementPrint } from "./garageInsuranceSettlementPrint.helper";
import {
  QUOTE_HEADER_VARS,
  QUOTE_PAGE_CSS,
  QUOTE_SHEET,
} from "./garageRepairQuotePrint.style";
import { GarageInsuranceSettlementPrintLines } from "./GarageInsuranceSettlementPrintLines";
import { GarageInsuranceSettlementPrintTotals } from "./GarageInsuranceSettlementPrintTotals";
import { GarageRepairQuotePrintHeading } from "./GarageRepairQuotePrintHeading";
import { GarageRepairQuotePrintInfo } from "./GarageRepairQuotePrintInfo";
import "./garageCasePrint.locale";

export interface GarageInsuranceSettlementPrintSheetProps {
  record: GarageCaseDetail;
  /** Đầu công ty do tầng app ghép vào vì dữ liệu thuộc module Hồ sơ công ty. */
  header?: React.ReactNode;
  /** Có thì in theo dịch vụ xuất hóa đơn thay cho dịch vụ thực làm. */
  invoiceLines?: readonly GarageCaseInvoiceLine[];
}

/** Bản in A4 "Quyết toán lệnh" của phiếu; xe thường thì phần bảo hiểm bằng 0 (cùng đầu trang, font với Báo giá sửa chữa). */
export const GarageInsuranceSettlementPrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageInsuranceSettlementPrintSheetProps
>(({ record, header, invoiceLines }, ref) => {
  const { t } = useV2Translation();
  const model = buildGarageInsuranceSettlementPrint(record, invoiceLines);
  const { party } = model;
  return (
    <div
      ref={ref}
      data-testid="garage-insurance-settlement-print-sheet"
      className={QUOTE_SHEET}
      style={QUOTE_HEADER_VARS}
    >
      <style>{QUOTE_PAGE_CSS}</style>
      {header}
      <GarageRepairQuotePrintHeading
        title={t("v2.garageCasePrint.settlement.title", "QUYẾT TOÁN LỆNH")}
        party={party}
      />
      <GarageRepairQuotePrintInfo
        party={party}
        insurerName={party.insurerName}
      />
      <div className="mt-[7.2pt]">
        <GarageInsuranceSettlementPrintLines
          rows={model.rows}
          totals={model.totals}
          adjustments={model.adjustments}
        />
      </div>
      <GarageInsuranceSettlementPrintTotals
        split={model.split}
        payments={model.payments}
        advisorName={party.advisorName}
      />
    </div>
  );
});
GarageInsuranceSettlementPrintSheet.displayName =
  "GarageInsuranceSettlementPrintSheet";
