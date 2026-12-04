import * as React from "react";
import { useReactToPrint } from "react-to-print";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import { useV2CompanyProfile } from "@/v2/modules/company-profile-management";
import type { GarageCashflowPrintData } from "@/shared/components/print-templates/garage-cashflow-print-template";
import { toGarageCashflowPrintData } from "./garageCashflowPrint.adapter";

/** In phiếu thu chi V2: dựng dữ liệu rồi mở hộp thoại in đúng một lần mỗi lần bấm. */
export function useGarageCashflowPrint() {
  const { data: companyProfile } = useV2CompanyProfile();
  const printRef = React.useRef<HTMLDivElement>(null);
  const pending = React.useRef(false);
  const [printData, setPrintData] =
    React.useState<GarageCashflowPrintData | null>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${printData?.variant === "PAYMENT" ? "PhieuChi" : "PhieuThu"}_${printData?.voucherCode ?? ""}`,
  });

  React.useEffect(() => {
    if (pending.current && printData) {
      pending.current = false;
      handlePrint();
    }
  }, [printData, handlePrint]);

  const print = React.useCallback((record: CashflowVoucherRecord) => {
    pending.current = true;
    setPrintData(toGarageCashflowPrintData(record));
  }, []);

  return { companyProfile, printRef, printData, print };
}
