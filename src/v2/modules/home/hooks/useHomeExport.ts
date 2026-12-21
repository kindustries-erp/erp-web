import { buildWorkflowFileName, useWorkflowPdf } from "@/v2/core/workflow";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { HOME_FILE_PREFIX } from "../data/homeFile";
import type { HomeCardGuide } from "../guide/homeGuide.type";
import { buildHomeFullDocument } from "../guide/homeGuideDocument";

/** Xuất PDF tài liệu hướng dẫn toàn bộ quy trình ERP. */
export function useHomeExport(guides: HomeCardGuide[]) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { busy, exportGuide, guideLayer } = useWorkflowPdf(
    t("v2.home.guide.page"),
  );

  const downloadPdf = async () => {
    if (busy) return;
    try {
      await exportGuide(
        buildHomeFullDocument(guides, t),
        buildWorkflowFileName(
          "toan-bo",
          new Date(),
          undefined,
          HOME_FILE_PREFIX,
        ),
      );
    } catch {
      showToast({
        title: t("v2.home.guide.pdfFailed"),
        variant: "destructive",
      });
    }
  };

  return { busy, downloadPdf, guideLayer };
}
