import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { buildGarageInvoiceQuotePrint } from "./garageCaseInvoicePrint.helper";
import { buildGarageRepairQuotePrint } from "./garageCasePrint.helper";
import { garageInternalPaidAsPayment } from "./garageCasePrintPayment.helper";
import {
  QUOTE_HEADER_VARS,
  QUOTE_PAGE_CSS,
  QUOTE_SHEET,
} from "./garageRepairQuotePrint.style";
import { GarageRepairQuotePrintFooter } from "./GarageRepairQuotePrintFooter";
import { GarageRepairQuotePrintHeading } from "./GarageRepairQuotePrintHeading";
import { GarageRepairQuotePrintInfo } from "./GarageRepairQuotePrintInfo";
import { GarageRepairQuotePrintLines } from "./GarageRepairQuotePrintLines";
import "./garageCasePrint.locale";

export interface GarageCustomerQuotePrintSheetProps {
  record: GarageCaseDetail;
  /** Đầu công ty do tầng app ghép vào vì dữ liệu thuộc module Hồ sơ công ty. */
  header?: React.ReactNode;
  /** Có thì in theo dịch vụ xuất hóa đơn thay cho dịch vụ thực làm. */
  invoiceLines?: readonly GarageCaseInvoiceLine[];
  /** In làm Quyết toán lệnh: đổi tiêu đề, Nội bộ thanh toán nằm trong dòng Đã TT. */
  settlement?: boolean;
}

/** Mẫu xe thường, khách tự trả (Báo giá sửa chữa, Quyết toán lệnh): hai nhóm hạng mục, tổng tiền và số tiền bằng chữ. */
export const GarageCustomerQuotePrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageCustomerQuotePrintSheetProps
>(({ record, header, invoiceLines, settlement = false }, ref) => {
  const { t } = useV2Translation();
  const model = invoiceLines
    ? buildGarageInvoiceQuotePrint(record, invoiceLines)
    : buildGarageRepairQuotePrint(record);
  const { party } = model;
  return (
    <div
      ref={ref}
      data-testid={
        settlement
          ? "garage-insurance-settlement-print-sheet"
          : "garage-repair-quote-print-sheet"
      }
      className={QUOTE_SHEET}
      style={QUOTE_HEADER_VARS}
    >
      <style>{QUOTE_PAGE_CSS}</style>
      {header}
      <GarageRepairQuotePrintHeading
        title={
          settlement
            ? t("v2.garageCasePrint.settlement.title", "QUYẾT TOÁN LỆNH")
            : t("v2.garageCasePrint.quote.title", "BÁO GIÁ SỬA CHỮA")
        }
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
        totals={
          settlement ? garageInternalPaidAsPayment(model.totals) : model.totals
        }
        advisorName={party.advisorName}
        completionNote={record.completionNote}
      />
    </div>
  );
});
GarageCustomerQuotePrintSheet.displayName = "GarageCustomerQuotePrintSheet";
