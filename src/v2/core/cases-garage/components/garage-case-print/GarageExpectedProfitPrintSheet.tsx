import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../cases";
import {
  buildGarageExpectedProfitPrint,
  type GaragePrintParty,
} from "./garageCasePrint.helper";
import { PRINT_PAGE_CSS, PRINT_SHEET } from "./garageCasePrint.style";
import { GarageExpectedProfitPrintTable } from "./GarageExpectedProfitPrintTable";
import { GarageExpectedProfitPrintTotals } from "./GarageExpectedProfitPrintTotals";
import "./garageCasePrint.locale";

export interface GarageExpectedProfitPrintSheetProps {
  record: GarageCaseDetail;
  /** Đầu công ty do tầng app ghép vào vì dữ liệu thuộc module Hồ sơ công ty. */
  header?: React.ReactNode;
  /** Ngày in; bỏ trống là ngày báo giá (lập phiếu, thiếu thì ngày nhận xe), không có thì hôm nay. */
  printDate?: Date;
}

function InfoColumn({ rows }: { rows: [string, string][] }) {
  return (
    <div className="w-1/2">
      {rows.map(([label, value]) => (
        <p key={label}>
          <span className="font-semibold">{label}:</span> {value}
        </p>
      ))}
    </div>
  );
}

function ProfitInfo({ party }: { party: GaragePrintParty }) {
  const { t } = useV2Translation();
  const c = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.common.${key}`, fallback);
  const p = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.profit.${key}`, fallback);
  const left: [string, string][] = [
    [c("customerName", "Tên khách hàng"), party.customerName],
    [c("address", "Địa chỉ"), party.address],
    [c("taxCode", "MST"), party.taxCode],
    [p("driverName", "Tên lái xe"), party.driverName],
    [c("phone", "Số điện thoại"), party.phone],
  ];
  const right: [string, string][] = [
    [c("plate", "Biển số xe"), party.licensePlate],
    [
      p("brandYear", "Thương hiệu / Năm SX"),
      [party.brand, party.manufactureYear].filter(Boolean).join(" / "),
    ],
    [
      p("modelOdometer", "Dòng xe / Số KM"),
      [party.model, party.odometer].filter(Boolean).join(" / "),
    ],
    [p("engine", "Số máy"), party.engineNumber],
    [p("vin", "Số VIN"), party.chassisNumber],
  ];
  return (
    <div className="mt-1.5 flex gap-3">
      <InfoColumn rows={left} />
      <InfoColumn rows={right} />
    </div>
  );
}

/** Bản in A4 "Lợi nhuận dự kiến" theo mẫu KGara. Dùng với `react-to-print`. */
export const GarageExpectedProfitPrintSheet = React.forwardRef<
  HTMLDivElement,
  GarageExpectedProfitPrintSheetProps
>(({ record, header, printDate }, ref) => {
  const { t } = useV2Translation();
  const model = buildGarageExpectedProfitPrint(record);
  const { party } = model;
  const p = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.profit.${key}`, fallback);
  const caseDate = record.issuedAt ?? record.receivedAt;
  const date = printDate ?? (caseDate ? new Date(caseDate) : new Date());
  const signers = [
    p("signDirector", "Giám Đốc"),
    p("signAccountant", "Kế Toán Dịch Vụ"),
    p("signManager", "TPDV"),
    p("signAdvisor", "Cố Vấn Dịch Vụ"),
  ];
  return (
    <div
      ref={ref}
      data-testid="garage-expected-profit-print-sheet"
      className={PRINT_SHEET}
    >
      <style>{PRINT_PAGE_CSS}</style>
      {header}
      <h1 className="my-1 text-center text-[18px] font-bold uppercase">
        {p("title", "LỢI NHUẬN DỰ KIẾN")}
      </h1>
      <div className="flex justify-between italic">
        <span>
          {p("number", "Số")}: {party.caseCode}
        </span>
        <span>
          {t("v2.garageCasePrint.profit.dateLine", {
            defaultValue: "Ngày {{day}} tháng {{month}} năm {{year}}",
            day: String(date.getDate()).padStart(2, "0"),
            month: String(date.getMonth() + 1).padStart(2, "0"),
            year: date.getFullYear(),
          })}
        </span>
      </div>
      <ProfitInfo party={party} />
      <p className="mt-1.5 bg-neutral-200 px-1 py-0.5 font-bold">
        {p("request", "Yêu cầu sửa chữa")}
      </p>
      <p className="px-1">{party.requestDescription}</p>
      <GarageExpectedProfitPrintTable
        title={t(
          "v2.garageCasePrint.common.group.services",
          "NHÂN CÔNG - DỊCH VỤ",
        )}
        group={model.services}
      />
      <GarageExpectedProfitPrintTable
        title={t("v2.garageCasePrint.common.group.parts", "VẬT TƯ PHỤ TÙNG")}
        group={model.parts}
        withCost
      />
      {/* Tổng tiền và chữ ký luôn cùng trang. */}
      <div className="break-inside-avoid">
        <GarageExpectedProfitPrintTotals totals={model.totals} />
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {signers.map((label) => (
            <p key={label} className="min-h-20 font-bold">
              {label}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
});
GarageExpectedProfitPrintSheet.displayName = "GarageExpectedProfitPrintSheet";
