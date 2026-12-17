import * as React from "react";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import type { VehicleBodyType } from "../../../domain/types/vehicleReception.types";
import { CAR_VIEWS } from "./printAssets";

export interface ReceptionPrintCarDiagramProps {
  title: string;
  bodyType: VehicleBodyType;
}

/** Hình thân vỏ xe 5 góc như mẫu, để cố vấn khoanh vị trí trầy, móp bằng tay. */
export const ReceptionPrintCarDiagram: React.FC<
  ReceptionPrintCarDiagramProps
> = ({ title, bodyType }) => {
  const v = CAR_VIEWS[bodyType];
  const img = (src: string, alt: string, cls: string) => (
    <V2Image
      src={src}
      alt={alt}
      loading="eager"
      className={`object-contain ${cls}`}
    />
  );
  return (
    <div data-testid="print-car-diagram">
      <div className="w-1/2 border border-black bg-neutral-200 px-1 font-bold">
        {title}
      </div>
      <div className="grid grid-cols-[42%_18%_1fr] items-center gap-2 px-1 py-1">
        <div className="flex flex-col gap-2">
          {img(v.left, "left", "h-[24mm] w-full")}
          {img(v.right, "right", "h-[24mm] w-full")}
        </div>
        <div className="flex flex-col gap-2">
          {img(v.front, "front", "h-[24mm] w-full")}
          {img(v.rear, "rear", "h-[24mm] w-full")}
        </div>
        {img(v.top, "top", "h-[34mm] w-full")}
      </div>
    </div>
  );
};
ReceptionPrintCarDiagram.displayName = "ReceptionPrintCarDiagram";
