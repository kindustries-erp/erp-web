import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { GarageCustomerQuotePrintSheet } from "./GarageCustomerQuotePrintSheet";
import {
  buildGarageInsuranceSettlementPrint,
  isGarageInsurancePrint,
} from "./garageInsuranceSettlementPrint.helper";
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

/** Mẫu xe bảo hiểm: bảng hạng mục và bảng chia theo bên trả (cùng đầu trang, font với Báo giá sửa chữa). */
const GarageInsuredSettlementPrintSheet = React.forwardRef<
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
GarageInsuredSettlementPrintSheet.displayName =
  "GarageInsuredSettlementPrintSheet";

/** Bản in A4 "Quyết toán lệnh". Xe thường dùng mẫu Báo giá sửa chữa, chỉ đổi tiêu đề và cách ghi Nội bộ thanh toán. */
export const GarageInsuranceSettlementPrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageInsuranceSettlementPrintSheetProps
>((props, ref) =>
  isGarageInsurancePrint(props.record) ? (
    <GarageInsuredSettlementPrintSheet ref={ref} {...props} />
  ) : (
    <GarageCustomerQuotePrintSheet ref={ref} settlement {...props} />
  ),
);
GarageInsuranceSettlementPrintSheet.displayName =
  "GarageInsuranceSettlementPrintSheet";
