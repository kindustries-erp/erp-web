import * as React from "react";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import {
  CheckResult,
  type ReceptionCheckSection,
} from "../../../domain/types/vehicleReception.types";
import { WARNING_LIGHT_ICONS } from "./printAssets";

export interface ReceptionPrintWarningLightsProps {
  section: ReceptionCheckSection;
}

/** Đèn cảnh báo như mẫu Excel: chỉ in icon, sau mỗi icon một ô vuông (đánh ✓ khi đèn sáng). */
export const ReceptionPrintWarningLights: React.FC<
  ReceptionPrintWarningLightsProps
> = ({ section }) => (
  <div
    className="flex gap-2 bg-neutral-200 p-1"
    data-print-section={section.sectionCode}
  >
    <div className="w-[16mm] shrink-0 text-[7.5px] font-bold leading-tight">
      {section.sectionName}:
    </div>
    <div className="grid flex-1 grid-cols-4 gap-x-2 gap-y-1">
      {section.items.map((i) => {
        const icon = WARNING_LIGHT_ICONS[i.itemCode];
        const on = i.result === CheckResult.CHECKED;
        return (
          <span
            key={i.itemCode}
            className="flex items-center justify-end gap-1"
            title={i.itemName}
          >
            {icon ? (
              <V2Image
                src={icon}
                alt={i.itemName}
                loading="eager"
                className="h-4 max-w-[9mm] object-contain"
              />
            ) : (
              <span className="text-[7px] font-bold">{i.itemName}</span>
            )}
            <span
              data-testid={`print-light-${i.itemCode}`}
              className="flex h-2.5 w-2.5 shrink-0 items-center justify-center border border-black bg-white text-[8px] font-bold leading-none"
            >
              {on ? "✓" : ""}
            </span>
          </span>
        );
      })}
    </div>
  </div>
);
ReceptionPrintWarningLights.displayName = "ReceptionPrintWarningLights";
