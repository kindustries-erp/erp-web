import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GaragePrintParty } from "./garageCasePrint.helper";
import "./garageCasePrint.locale";

/** Tiêu đề bản in và dòng Ngày xe vào / Số lệnh / Thời gian nhận xe (dùng chung Báo giá và Quyết toán). */
export function GarageRepairQuotePrintHeading({
  title,
  party,
}: {
  title: string;
  party: Pick<GaragePrintParty, "receivedDate" | "caseCode" | "receivedTime">;
}) {
  const { t } = useV2Translation();
  const q = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.${key}`, fallback);
  return (
    <>
      <h1 className="mt-[8.6pt] text-center text-[19.68pt] font-bold leading-[22pt]">
        {title}
      </h1>
      <div className="mb-[1.6pt] mt-[2.5pt] grid grid-cols-[248.7pt_1fr_auto] italic">
        <span className="pl-[32.6pt]">
          {q("entryDate", "Ngày xe vào")}: {party.receivedDate}
        </span>
        <span>
          {q("orderNo", "Số lệnh")}: {party.caseCode}
        </span>
        <span className="pr-[7.3pt]">
          {q("receivedTime", "Thời gian nhận xe")}: {party.receivedTime}
        </span>
      </div>
    </>
  );
}
