import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { formatQuotePrintNumber } from "./garageCasePrint.helper";
import { buildGarageInsuranceSettlementPrint } from "./garageInsuranceSettlementPrint.helper";
import {
  INSURANCE_QUOTE_SPLIT_WIDTHS,
  QUOTE_HEADER_VARS,
  QUOTE_PAGE_CSS,
  QUOTE_SHEET,
} from "./garageRepairQuotePrint.style";
import { GarageInsuranceQuotePrintLines } from "./GarageInsuranceQuotePrintLines";
import { GarageInsuranceSettlementPrintTotals } from "./GarageInsuranceSettlementPrintTotals";
import { GarageRepairQuotePrintHeading } from "./GarageRepairQuotePrintHeading";
import { GarageRepairQuotePrintInfo } from "./GarageRepairQuotePrintInfo";
import "./garageCasePrint.locale";

export interface GarageInsuranceQuotePrintSheetProps {
  record: GarageCaseDetail;
  header?: React.ReactNode;
  /** Có thì in theo dịch vụ xuất hóa đơn thay cho dịch vụ thực làm. */
  invoiceLines?: readonly GarageCaseInvoiceLine[];
}

/** Mẫu "Báo giá sửa chữa" của xe bảo hiểm: mỗi dòng tách KHTT/BHTT, cuối là bảng chia theo bên trả. */
export const GarageInsuranceQuotePrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageInsuranceQuotePrintSheetProps
>(({ record, header, invoiceLines }, ref) => {
  const { t } = useV2Translation();
  const model = buildGarageInsuranceSettlementPrint(record, invoiceLines);
  const { party } = model;
  const note = record.completionNote?.trim();
  return (
    <div
      ref={ref}
      data-testid="garage-repair-quote-print-sheet"
      className={QUOTE_SHEET}
      style={QUOTE_HEADER_VARS}
    >
      <style>{QUOTE_PAGE_CSS}</style>
      {header}
      <GarageRepairQuotePrintHeading
        title={t("v2.garageCasePrint.quote.title", "BÁO GIÁ SỬA CHỮA")}
        party={party}
      />
      <GarageRepairQuotePrintInfo
        party={party}
        insurerName={party.insurerName}
      />
      <div className="mt-[7.2pt]">
        <GarageInsuranceQuotePrintLines
          rows={model.rows}
          totals={model.totals}
          adjustments={model.adjustments}
        />
      </div>
      {note ? (
        <p className="mt-[7.2pt]" data-testid="print-quote-completion-note">
          {t("v2.garageCasePrint.quote.completionNote", "Ghi chú")}: {note}
        </p>
      ) : null}
      <GarageInsuranceSettlementPrintTotals
        split={model.split}
        payments={model.payments}
        showPayments={false}
        advisorName={party.advisorName}
        widths={INSURANCE_QUOTE_SPLIT_WIDTHS}
        format={formatQuotePrintNumber}
      />
    </div>
  );
});
GarageInsuranceQuotePrintSheet.displayName = "GarageInsuranceQuotePrintSheet";
