import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail, GarageCaseInvoiceLine } from "../../cases";
import { buildGarageInvoiceQuotePrint } from "./garageCaseInvoicePrint.helper";
import {
  buildGarageRepairQuotePrint,
  type GaragePrintParty,
} from "./garageCasePrint.helper";
import { PRINT_PAGE_CSS, PRINT_SHEET } from "./garageCasePrint.style";
import { GarageRepairQuotePrintFooter } from "./GarageRepairQuotePrintFooter";
import { GarageRepairQuotePrintLines } from "./GarageRepairQuotePrintLines";
import "./garageCasePrint.locale";

export interface GarageRepairQuotePrintSheetProps {
  record: GarageCaseDetail;
  /** Đầu công ty do tầng app ghép vào vì dữ liệu thuộc module Hồ sơ công ty. */
  header?: React.ReactNode;
  /** Có thì in theo dịch vụ xuất hóa đơn thay cho dịch vụ thực làm. */
  invoiceLines?: readonly GarageCaseInvoiceLine[];
}

function InfoBox({ rows }: { rows: [string, string][] }) {
  return (
    <div className="w-1/2 rounded border border-black p-1.5">
      {rows.map(([label, value]) => (
        <p key={label}>
          <span className="font-semibold">{label}:</span> {value}
        </p>
      ))}
    </div>
  );
}

function QuoteInfo({ party }: { party: GaragePrintParty }) {
  const { t } = useV2Translation();
  const q = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.${key}`, fallback);
  const left: [string, string][] = [
    [q("customer", "Tên KH"), party.customerName],
    [t("v2.garageCasePrint.common.address", "Địa chỉ"), party.address],
    [q("customerPhone", "Điện thoại"), party.phone],
    [t("v2.garageCasePrint.common.taxCode", "Mã số thuế"), party.taxCode],
    [q("driver", "Lái xe / Điện thoại"), party.driverName],
  ];
  const right: [string, string][] = [
    [q("plate", "Biển số"), party.licensePlate],
    [q("brand", "Hiệu xe"), party.brand],
    [q("model", "Dòng xe"), party.model],
    [q("chassis", "Số khung"), party.chassisNumber],
    [q("engine", "Số máy"), party.engineNumber],
    [q("odometer", "Số km"), party.odometer],
    [
      q("expectedDelivery", "Thời gian giao xe dự kiến"),
      party.expectedDelivery,
    ],
  ];
  return (
    <div className="my-1.5 flex gap-2">
      <InfoBox rows={left} />
      <InfoBox rows={right} />
    </div>
  );
}

/** Bản in A4 "Báo giá sửa chữa" theo mẫu KGara. Dùng với `react-to-print`. */
export const GarageRepairQuotePrintSheet = React.forwardRef<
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
      className={PRINT_SHEET}
    >
      <style>{PRINT_PAGE_CSS}</style>
      {header}
      <h1 className="my-1 text-center text-[18px] font-bold uppercase">
        {q("title", "BÁO GIÁ SỬA CHỮA")}
      </h1>
      <div className="flex justify-between">
        <span>
          {q("entryDate", "Ngày xe vào")}: {party.receivedDate}
        </span>
        <span>
          {q("orderNo", "Số lệnh")}: {party.caseCode}
        </span>
        <span>
          {q("receivedTime", "Thời gian nhận xe")}: {party.receivedTime}
        </span>
      </div>
      <QuoteInfo party={party} />
      <GarageRepairQuotePrintLines
        services={model.services}
        parts={model.parts}
      />
      <GarageRepairQuotePrintFooter
        totals={model.totals}
        advisorName={party.advisorName}
        completionNote={record.completionNote}
      />
    </div>
  );
});
GarageRepairQuotePrintSheet.displayName = "GarageRepairQuotePrintSheet";
