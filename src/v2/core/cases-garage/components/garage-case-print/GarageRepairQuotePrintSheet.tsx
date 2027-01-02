import * as React from "react";
import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { GarageCustomerQuotePrintSheet } from "./GarageCustomerQuotePrintSheet";
import { GarageInsuranceQuotePrintSheet } from "./GarageInsuranceQuotePrintSheet";
import { isGarageInsurancePrint } from "./garageInsuranceSettlementPrint.helper";

export interface GarageRepairQuotePrintSheetProps {
  record: GarageCaseDetail;
  /** Đầu công ty do tầng app ghép vào vì dữ liệu thuộc module Hồ sơ công ty. */
  header?: React.ReactNode;
  /** Có thì in theo dịch vụ xuất hóa đơn thay cho dịch vụ thực làm. */
  invoiceLines?: readonly GarageCaseInvoiceLine[];
}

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
