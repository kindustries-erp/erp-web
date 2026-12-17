import * as React from "react";
import { GarageCashflowPrintTemplate } from "@/shared/components/print-templates/garage-cashflow-print-template";
import type { useGarageCashflowPrint } from "./useGarageCashflowPrint";

export interface GarageCashflowPrintFrameProps {
  printer: ReturnType<typeof useGarageCashflowPrint>;
}

/** Khung ẩn chứa bản in; `react-to-print` chép nội dung ra cửa sổ in. */
export const GarageCashflowPrintFrame: React.FC<
  GarageCashflowPrintFrameProps
> = ({ printer }) => (
  <div style={{ display: "none" }} data-testid="garage-cashflow-print-frame">
    <GarageCashflowPrintTemplate
      ref={printer.printRef}
      companyProfile={printer.companyProfile}
      data={printer.printData}
    />
  </div>
);
