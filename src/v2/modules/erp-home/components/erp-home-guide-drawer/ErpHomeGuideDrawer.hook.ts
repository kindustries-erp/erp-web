import { buildWorkflowFileName, useWorkflowPdf } from "@/v2/core/workflow";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { ERP_HOME_FILE_PREFIX } from "../../data/erpHomeFile";
import type { ErpHomeCardGuide } from "../../guide/erpHomeGuide.type";
import { buildErpHomeCardDocument } from "../../guide/erpHomeGuideDocument";

/** Xuất PDF hướng dẫn của thẻ đang xem. */
export function useErpHomeGuideDrawer(guide: ErpHomeCardGuide | null) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { busy, exportGuide, guideLayer } = useWorkflowPdf(
    t("v2.erpHome.guide.page"),
  );

  const downloadPdf = async () => {
    if (!guide || busy) return;
    try {
      await exportGuide(
        buildErpHomeCardDocument(guide, t),
        buildWorkflowFileName(
          guide.id,
          new Date(),
          undefined,
          ERP_HOME_FILE_PREFIX,
        ),
      );
    } catch {
      showToast({
        title: t("v2.erpHome.guide.pdfFailed"),
        variant: "destructive",
      });
    }
  };

  return { t, busy, downloadPdf, guideLayer };
}
