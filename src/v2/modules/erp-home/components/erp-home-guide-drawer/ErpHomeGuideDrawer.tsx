import * as React from "react";
import { BookOpen } from "lucide-react";
import type { WorkflowCardAction } from "@/v2/core/workflow";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import type { ErpHomeCardGuide } from "../../guide/erpHomeGuide.type";
import { useErpHomeGuideDrawer } from "./ErpHomeGuideDrawer.hook";
import { ErpHomeGuideContent } from "./ErpHomeGuideContent";

export interface ErpHomeGuideDrawerProps {
  open: boolean;
  guide: ErpHomeCardGuide | null;
  /** Hành động của thẻ: quyết định nút "Mở trang" bật hay tắt. */
  action?: WorkflowCardAction;
  onClose: () => void;
  isMinimized?: boolean;
  onMinimizeChange?: (minimized: boolean) => void;
  /** Bấm bước trước, bước sau: chuyển sang hướng dẫn của thẻ đó. */
  onSelectCard: (cardId: string) => void;
}

/** Hướng dẫn chi tiết của một thẻ trên trang chủ, kèm tải PDF và mở trang. */
export const ErpHomeGuideDrawer: React.FC<ErpHomeGuideDrawerProps> = ({
  open,
  guide,
  action,
  onClose,
  isMinimized,
  onMinimizeChange,
  onSelectCard,
}) => {
  const { t, busy, downloadPdf, guideLayer } = useErpHomeGuideDrawer(guide);

  return (
    <>
      <V2StandardDrawer
        open={open && Boolean(guide)}
        mode="view"
        onClose={onClose}
        isMinimized={isMinimized}
        onMinimizeChange={onMinimizeChange}
        title={guide?.title ?? ""}
        subtitle={guide?.laneTitle}
        icon={<BookOpen className="h-4 w-4 text-primary" />}
        layout="1-column"
        size="md"
        leftPanel={
          guide && (
            <ErpHomeGuideContent guide={guide} onSelectCard={onSelectCard} />
          )
        }
        actions={[
          {
            label: t("v2.erpHome.guide.downloadPdf"),
            onClick: () => void downloadPdf(),
            align: "left",
            variant: "outline",
            loading: busy,
            disabled: busy,
          },
          {
            label: t("v2.erpHome.guide.openPage"),
            onClick: action?.onActivate,
            primary: true,
            disabled: !action || action.locked,
            disabledReason: action?.lockedReason,
          },
        ]}
      />
      {guideLayer}
    </>
  );
};
