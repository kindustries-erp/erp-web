import type * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GaragePrintParty } from "./garageCasePrint.helper";
import { QUOTE_BOX, QUOTE_SMALL } from "./garageRepairQuotePrint.style";
import "./garageCasePrint.locale";

/** Mỗi dòng trong ô cao 15.4pt như hàng Excel của mẫu; địa chỉ chiếm hai dòng. */
const ROW = "flex min-h-[15.4pt] items-center";
/** Lệnh sửa chữa chưa có SĐT thì in dòng chấm để ghi tay. */
const PHONE_BLANK = ".".repeat(21);

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <span>
      {label}
      {value === undefined ? "" : `: ${value}`}
    </span>
  );
}

/** Hai trường trên cùng một dòng; trường sau bắt đầu ở cột cố định như mẫu. */
function Pair({
  first,
  second,
  offset,
  className = "",
}: {
  first: React.ReactNode;
  second: React.ReactNode;
  offset: string;
  className?: string;
}) {
  return (
    <div className={`${ROW} ${className}`}>
      <span className={`${offset} shrink-0`}>{first}</span>
      {second}
    </div>
  );
}

/**
 * Hai ô bo góc dưới tiêu đề: khách hàng bên trái, xe bên phải. Có `insurerName` (mẫu Quyết toán lệnh) thì
 * ô trái thêm dòng Bảo hiểm và địa chỉ chỉ chiếm một dòng để hai ô vẫn cao bằng nhau.
 * `repairOrder` (mẫu Lệnh sửa chữa) thì bỏ Mã số thuế, thiếu SĐT thì in dòng chấm.
 */
export function GarageRepairQuotePrintInfo({
  party,
  insurerName,
  repairOrder = false,
}: {
  party: GaragePrintParty;
  insurerName?: string;
  repairOrder?: boolean;
}) {
  const withInsurer = insurerName !== undefined;
  const { t } = useV2Translation();
  const q = (key: string, fallback: string) =>
    t(`v2.garageCasePrint.quote.${key}`, fallback);
  return (
    <div className="flex gap-[2.1pt] pl-[0.45pt] pr-[2.4pt]">
      <div
        className={`${QUOTE_BOX} w-[273.5pt] pb-[4.5pt] pl-[2.2pt] pr-[1pt] pt-[1.2pt]`}
      >
        <div className={ROW}>
          <Field label={q("customer", "Tên KH")} value={party.customerName} />
        </div>
        <div
          className={`flex items-center ${withInsurer ? "min-h-[15.4pt]" : "min-h-[30.8pt]"}`}
        >
          <Field
            label={t("v2.garageCasePrint.common.address", "Địa chỉ")}
            value={party.address}
          />
        </div>
        <div className={ROW}>
          <Field
            label={q("customerPhone", "Điện thoại")}
            value={party.domesticPhone || (repairOrder ? PHONE_BLANK : "")}
          />
        </div>
        {repairOrder ? null : (
          <div className={ROW}>
            <Field
              label={t("v2.garageCasePrint.common.taxCode", "Mã số thuế")}
              value={party.taxCode}
            />
          </div>
        )}
        <Pair
          className={QUOTE_SMALL}
          offset="w-[168.9pt]"
          first={
            <Field label={q("driver", "Lái xe")} value={party.driverName} />
          }
          second={<Field label={q("driverPhone", "Điện thoại")} value="" />}
        />
        {withInsurer ? (
          <div className={ROW}>
            <Field
              label={t("v2.garageCasePrint.settlement.insurer", "Bảo hiểm")}
              value={insurerName}
            />
          </div>
        ) : null}
      </div>
      <div
        className={`${QUOTE_BOX} flex-1 pb-[4.5pt] pl-[3.1pt] pr-[1pt] pt-[1.2pt]`}
      >
        <div className={ROW}>
          <Field label={q("plate", "Biển số")} value={party.licensePlate} />
        </div>
        <div className={ROW}>
          <Field label={q("brand", "Hiệu xe")} value={party.brand} />
        </div>
        <div className={ROW}>
          <Field label={q("model", "Dòng xe")} value={party.model} />
        </div>
        <div className={ROW}>
          <Field label={q("chassis", "Số khung")} value={party.chassisNumber} />
        </div>
        <Pair
          offset="w-[166.3pt]"
          first={
            <Field label={q("engine", "Số máy")} value={party.engineNumber} />
          }
          second={
            <Field label={q("odometer", "Số km")} value={party.odometer} />
          }
        />
        <div className={ROW}>
          <span>
            {q("expectedDelivery", "Thời gian giao xe dự kiến")}{" "}
            {party.expectedDelivery}
          </span>
        </div>
      </div>
    </div>
  );
}
