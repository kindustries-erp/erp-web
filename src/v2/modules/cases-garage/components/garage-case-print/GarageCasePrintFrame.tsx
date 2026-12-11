import * as React from "react";
import {
  GarageCasePrintKind,
  GarageExpectedProfitPrintSheet,
  GarageRepairQuotePrintSheet,
} from "@/v2/core/cases-garage";
import type { useGarageCasePrint } from "./useGarageCasePrint";

export interface GarageCasePrintFrameProps {
  /** Phiếu in lấy từ `printer.record` (đã gồm bản nháp nếu có). */
  printer: ReturnType<typeof useGarageCasePrint>;
  /** Đầu công ty do tầng app ghép vào. */
  PrintHeader?: React.ComponentType;
}

/** Khung ẩn chứa bản in đang chọn; `react-to-print` chép nội dung ra cửa sổ in. */
export function GarageCasePrintFrame({
  printer,
  PrintHeader,
}: GarageCasePrintFrameProps) {
  const { record } = printer;
  if (!record || !printer.kind) return null;
  const header = PrintHeader ? <PrintHeader /> : undefined;
  return (
    <div style={{ display: "none" }} data-testid="garage-case-print-frame">
      {printer.kind === GarageCasePrintKind.EXPECTED_PROFIT ? (
        <GarageExpectedProfitPrintSheet
          ref={printer.printRef}
          record={record}
          header={header}
        />
      ) : (
        <GarageRepairQuotePrintSheet
          ref={printer.printRef}
          record={record}
          header={header}
        />
      )}
    </div>
  );
}
