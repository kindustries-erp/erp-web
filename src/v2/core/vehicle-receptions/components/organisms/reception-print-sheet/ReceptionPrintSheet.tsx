import * as React from "react";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { PRINT_FLOW_CSS } from "@/v2/shared/constants";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { hasAnyResult } from "../../../domain/rules/receptionPrintLayout.rule";
import {
  ReceptionStage,
  type ReceptionDetail,
} from "../../../domain/types/vehicleReception.types";
import { ReceptionPrintForm } from "./ReceptionPrintForm";

export interface ReceptionPrintSheetProps {
  detail: ReceptionDetail;
  /** photoId → URL ảnh đã tải (object URL), để in không vướng CORS */
  photoSrcs: Record<string, string | undefined>;
  companyName?: string | null;
  logoUrl?: string | null;
}

/**
 * Bản in A4 theo mẫu Excel "Phiếu tiếp nhận và bàn giao xe" (react-to-print, "Lưu dưới dạng PDF").
 * Trang 1: kết quả lúc nhận. Trang 2: lúc giao (khi đã kiểm). Trang cuối: ảnh chụp.
 * Chữ ký để trống, khách và tư vấn dịch vụ ký tay trên bản in.
 */
export const ReceptionPrintSheet = React.forwardRef<
  HTMLDivElement,
  ReceptionPrintSheetProps
>(({ detail: d, photoSrcs, companyName, logoUrl }, ref) => {
  const { t } = useV2Translation();
  const stages = hasAnyResult(d.checks.DELIVERY)
    ? [ReceptionStage.RECEPTION, ReceptionStage.DELIVERY]
    : [ReceptionStage.RECEPTION];
  const photos = [...d.photos.RECEPTION, ...d.photos.DELIVERY].filter(
    (ph) => photoSrcs[ph.id],
  );

  return (
    <div
      ref={ref}
      data-testid="reception-print-sheet"
      className="bg-white text-black"
    >
      <style>{`@page { size: A4 portrait; margin: 8mm 9mm; } ${PRINT_FLOW_CSS}`}</style>
      {stages.map((stage) => (
        <ReceptionPrintForm
          key={stage}
          detail={d}
          stage={stage}
          companyName={companyName}
          logoUrl={logoUrl}
        />
      ))}
      {photos.length > 0 && (
        <section className="text-[9px]">
          <h2 className="mb-1 text-[12px] font-bold uppercase">
            {t("v2.vehicleReceptions.print.photos")} · {d.receptionNo}
          </h2>
          <div className="grid grid-cols-4 gap-2">
            {photos.map((ph) => (
              <figure key={ph.id} className="break-inside-avoid">
                <V2Image
                  loading="eager"
                  src={photoSrcs[ph.id]}
                  alt={ph.angleName ?? ph.angle}
                  className="h-28 w-full border border-black object-cover"
                />
                <figcaption>
                  {[
                    t(`v2.vehicleReceptions.stage.${ph.stage}`),
                    ph.angleName,
                    ph.note,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});
ReceptionPrintSheet.displayName = "ReceptionPrintSheet";
