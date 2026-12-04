import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ReceptionCheckSection } from "../../../domain/types/vehicleReception.types";
import { ReceptionPrintCheckTable } from "./ReceptionPrintCheckTable";
import { ReceptionPrintFuelGauge } from "./ReceptionPrintFuelGauge";
import { ReceptionPrintWarningLights } from "./ReceptionPrintWarningLights";

export interface ReceptionPrintInteriorProps {
  interior?: ReceptionCheckSection;
  warningLights?: ReceptionCheckSection;
  fuelLevel: number | null;
  odometerKm: number | null;
}

const DOTS = "border-b border-dotted border-black";

/** Khối nội thất của mẫu Excel: thước xăng, số km, bảng nội thất; bên phải đèn cảnh báo và ô "Khác". */
export const ReceptionPrintInterior: React.FC<ReceptionPrintInteriorProps> = ({
  interior,
  warningLights,
  fuelLevel,
  odometerKm,
}) => {
  const { t } = useV2Translation();
  const p = (key: string) => t(`v2.vehicleReceptions.print.${key}`);

  return (
    <div className="grid grid-cols-[36%_1fr] gap-2">
      <div className="flex flex-col gap-0.5">
        <ReceptionPrintFuelGauge level={fuelLevel} label={p("fuel")} />
        <ReceptionPrintCheckTable
          section={interior}
          headLabel={
            <span className="flex gap-1 font-normal">
              {p("odometer")}:
              <b className={`flex-1 ${DOTS}`}>
                {odometerKm?.toLocaleString("vi-VN") ?? ""}
              </b>
            </span>
          }
        />
      </div>
      <div className="flex flex-col gap-1">
        {warningLights && (
          <ReceptionPrintWarningLights section={warningLights} />
        )}
        <div className="flex-1 border border-black p-1">
          {p("other")}: {interior?.otherNote ?? ""}
          {!interior?.otherNote &&
            [0, 1].map((n) => (
              <span key={n} className={`block ${DOTS}`}>
                &nbsp;
              </span>
            ))}
        </div>
      </div>
    </div>
  );
};
ReceptionPrintInterior.displayName = "ReceptionPrintInterior";
