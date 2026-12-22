import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { buildGarageInvoiceQuotePrint } from "./garageCaseInvoicePrint.helper";
import { buildGarageRepairQuotePrint } from "./garageCasePrint.helper";
import {
  QUOTE_HEADER_VARS,
  QUOTE_PAGE_CSS,
  QUOTE_SHEET,
} from "./garageRepairQuotePrint.style";
import { GarageInsuranceQuotePrintSheet } from "./GarageInsuranceQuotePrintSheet";
import { isGarageInsurancePrint } from "./garageInsuranceSettlementPrint.helper";
import { GarageRepairQuotePrintFooter } from "./GarageRepairQuotePrintFooter";
import { GarageRepairQuotePrintHeading } from "./GarageRepairQuotePrintHeading";
import { GarageRepairQuotePrintInfo } from "./GarageRepairQuotePrintInfo";
import { GarageRepairQuotePrintLines } from "./GarageRepairQuotePrintLines";
import "./garageCasePrint.locale";

export interface GarageRepairQuotePrintSheetProps {
  record: GarageCaseDetail;
  /** Đầu công ty do tầng app ghép vào vì dữ liệu thuộc module Hồ sơ công ty. */
  header?: React.ReactNode;
  /** Có thì in theo dịch vụ xuất hóa đơn thay cho dịch vụ thực làm. */
  invoiceLines?: readonly GarageCaseInvoiceLine[];
}

/** Mẫu cho khách tự trả: hai nhóm hạng mục, tổng tiền và số tiền bằng chữ. */
const GarageCustomerQuotePrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageRepairQuotePrintSheetProps
>(({ record, header, invoiceLines }, ref) => {
  const { t } = useV2Translation();
  const model = invoiceLines
    ? buildGarageInvoiceQuotePrint(record, invoiceLines)
    : buildGarageRepairQuotePrint(record);
  const { party } = model;
  const q = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.${key}`, fallback);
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
        title={q("title", "BÁO GIÁ SỬA CHỮA")}
        party={party}
      />
      <GarageRepairQuotePrintInfo party={party} />
      <div className="mt-[7.2pt]">
        <GarageRepairQuotePrintLines
          services={model.services}
          parts={model.parts}
        />
      </div>
      <GarageRepairQuotePrintFooter
        totals={model.totals}
        advisorName={party.advisorName}
        completionNote={record.completionNote}
      />
    </div>
  );
});
GarageCustomerQuotePrintSheet.displayName = "GarageCustomerQuotePrintSheet";

/**
 * Bản in A4 "Báo giá sửa chữa", dùng với `react-to-print`. Xe bảo hiểm in mẫu tách khách trả và bảo hiểm trả,
 * xe khác in mẫu cho khách tự trả.
 */
export const GarageRepairQuotePrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageRepairQuotePrintSheetProps
>((props, ref) =>
  isGarageInsurancePrint(props.record) ? (
    <GarageInsuranceQuotePrintSheet ref={ref} {...props} />
  ) : (
    <GarageCustomerQuotePrintSheet ref={ref} {...props} />
  ),
);
GarageRepairQuotePrintSheet.displayName = "GarageRepairQuotePrintSheet";
