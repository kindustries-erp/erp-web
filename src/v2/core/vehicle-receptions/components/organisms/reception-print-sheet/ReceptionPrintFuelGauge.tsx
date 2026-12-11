import * as React from "react";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { cn } from "@/v2/shared/utils/cn";
import { FUEL_LABELS } from "../../../domain/rules/receptionStatus.rule";
import { FUEL_LEVEL_MAX } from "../../../domain/types/vehicleReception.types";
import { FUEL_ICON } from "./printAssets";

export interface ReceptionPrintFuelGaugeProps {
  /** 0..4 (E..F); null thì để trống cho viết tay */
  level: number | null;
  label: string;
}

/**
 * Thước nhiên liệu như mẫu Excel: icon bình xăng, nhãn E · 1/4 · 1/2 · 3/4 · F nằm đúng vạch,
 * thanh 4 ô bên dưới tô đậm tới mức đã chọn.
 */
export const ReceptionPrintFuelGauge: React.FC<
  ReceptionPrintFuelGaugeProps
> = ({ level, label }) => (
  <div className="flex items-end gap-1.5" data-testid="print-fuel-gauge">
    <V2Image
      src={FUEL_ICON}
      alt={label}
      loading="eager"
      className="h-6 w-6 object-contain"
    />
    <div className="flex-1">
      <div className="relative h-3.5 text-[8px]">
        {FUEL_LABELS.map((text, idx) => (
          <span
            key={text}
            data-testid={`print-fuel-${idx}`}
            data-active={level === idx || undefined}
            className={cn(
              "absolute top-0 -translate-x-1/2 leading-none",
              (idx === 0 || idx === FUEL_LEVEL_MAX || idx === 2) && "font-bold",
              level === idx && "rounded-sm bg-black px-0.5 text-white",
            )}
            style={{ left: `${(idx / FUEL_LEVEL_MAX) * 100}%` }}
          >
            {text}
          </span>
        ))}
      </div>
      <div className="flex h-3 border border-black">
        {Array.from({ length: FUEL_LEVEL_MAX }, (_, idx) => (
          <span
            key={idx}
            data-testid={`print-fuel-cell-${idx}`}
            data-filled={(level ?? 0) > idx || undefined}
            className={cn(
              "flex-1 border-black [&:not(:last-child)]:border-r",
              (level ?? 0) > idx && "bg-neutral-500",
            )}
          />
        ))}
      </div>
    </div>
  </div>
);
ReceptionPrintFuelGauge.displayName = "ReceptionPrintFuelGauge";
