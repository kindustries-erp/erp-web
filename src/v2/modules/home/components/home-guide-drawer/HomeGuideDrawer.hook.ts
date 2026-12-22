import { buildWorkflowFileName, useWorkflowPdf } from "@/v2/core/workflow";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { HOME_FILE_PREFIX } from "../../data/homeFile";
import type { HomeCardGuide } from "../../guide/homeGuide.type";
import { buildHomeCardDocument } from "../../guide/homeGuideDocument";

/** Xuất PDF hướng dẫn của thẻ đang xem. */
export function useHomeGuideDrawer(guide: HomeCardGuide | null) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { busy, exportGuide, guideLayer } = useWorkflowPdf(
    t("v2.home.guide.page"),
  );

  const downloadPdf = async () => {
    if (!guide || busy) return;
    try {
      await exportGuide(
        buildHomeCardDocument(guide, t),
        buildWorkflowFileName(
          guide.id,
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

  return { t, busy, downloadPdf, guideLayer };
}
