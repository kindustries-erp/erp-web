import * as React from "react";
import {
  GarageCaseLineSetModal,
  GarageCaseLineSetPurpose,
  GarageCasePrintKind,
  GarageExpectedProfitPrintSheet,
  GarageInsuranceSettlementPrintSheet,
  GarageRepairOrderPrintSheet,
  GarageRepairQuotePrintSheet,
  isGarageCasePrintExcel,
} from "@/v2/core/cases-garage";
import type { useGarageCasePrint } from "./useGarageCasePrint";

export interface GarageCasePrintFrameProps {
  /** Phiếu in lấy từ `printer.record` (đã gồm bản nháp nếu có). */
  printer: ReturnType<typeof useGarageCasePrint>;
  /** Đầu công ty do tầng app ghép vào. */
  PrintHeader?: React.ComponentType;
}

/**
 * Khung ẩn chứa bản in đang chọn; `react-to-print` chép nội dung ra cửa sổ in. Kèm hộp chọn bộ dòng
 * (thực làm hay xuất hóa đơn) khi phiếu bật hạng mục hóa đơn riêng.
 */
export function GarageCasePrintFrame({
  printer,
  PrintHeader,
}: GarageCasePrintFrameProps) {
  const { record, lineSetChoice } = printer;
  const { choice } = lineSetChoice;
  const header = PrintHeader ? <PrintHeader /> : undefined;
  return (
    <>
      <GarageCaseLineSetModal
        open={Boolean(choice)}
        purpose={
          isGarageCasePrintExcel(choice?.kind)
            ? GarageCaseLineSetPurpose.EXCEL
            : GarageCaseLineSetPurpose.PRINT
        }
        loading={lineSetChoice.loading}
        onChoose={lineSetChoice.choose}
        onCancel={lineSetChoice.cancel}
      />
      {record && printer.kind ? (
        <div style={{ display: "none" }} data-testid="garage-case-print-frame">
          {printer.kind === GarageCasePrintKind.EXPECTED_PROFIT ? (
            <GarageExpectedProfitPrintSheet
              ref={printer.printRef}
              record={record}
              header={header}
            />
          ) : printer.kind === GarageCasePrintKind.REPAIR_ORDER ? (
            <GarageRepairOrderPrintSheet
              ref={printer.printRef}
              record={record}
            />
          ) : printer.kind === GarageCasePrintKind.INSURANCE_SETTLEMENT ? (
            <GarageInsuranceSettlementPrintSheet
              ref={printer.printRef}
              record={record}
              header={header}
              invoiceLines={printer.invoiceLines}
            />
          ) : (
            <GarageRepairQuotePrintSheet
              ref={printer.printRef}
              record={record}
              header={header}
              invoiceLines={printer.invoiceLines}
            />
          )}
        </div>
      ) : (
        // Chưa in: mount sẵn đầu bản in để logo tải xong trước lần in đầu.
        <div style={{ display: "none" }}>{header}</div>
      )}
    </>
  );
}
