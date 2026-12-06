import * as React from "react";
import { useReactToPrint } from "react-to-print";
import type { CashflowVoucherRecord } from "@/v2/core/cashflow-vouchers";
import { garageVoucherContentLabel } from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2CompanyProfile } from "@/v2/modules/company-profile-management";
import type { GarageCashflowPrintData } from "@/shared/components/print-templates/garage-cashflow-print-template";
import { useGarageCashflowCompanyAccountsQuery } from "../../api";
import {
  buildGarageCashflowPrintQr,
  toGarageCashflowPrintData,
} from "./garageCashflowPrint.adapter";

/** In phiếu thu chi V2 (kèm thẻ QR chuyển khoản): dựng dữ liệu rồi mở hộp thoại in đúng một lần mỗi lần bấm. */
export function useGarageCashflowPrint() {
  const { data: companyProfile } = useV2CompanyProfile();
  const { t } = useV2Translation();
  const companyAccounts = useGarageCashflowCompanyAccountsQuery();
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

  /** Dựng thẻ QR trước (lỗi thì in không có QR), rồi mới mở hộp thoại in. */
  const print = React.useCallback(
    async (record: CashflowVoucherRecord) => {
      const qr = await buildGarageCashflowPrintQr(
        record,
        companyAccounts,
        companyProfile?.companyName,
      ).catch(() => undefined);
      pending.current = true;
      setPrintData(
        toGarageCashflowPrintData(record, qr, (value) =>
          garageVoucherContentLabel(t, value),
        ),
      );
    },
    [companyAccounts, companyProfile?.companyName, t],
  );

  return { companyProfile, printRef, printData, print };
}
