import * as React from "react";
import { BookOpen, Download, LayoutGrid } from "lucide-react";
import { WorkflowCanvas, WorkflowCanvasVariant } from "@/v2/core/workflow";
import { V2Button } from "@/v2/shared/components";
import { V2ContextMenu } from "@/v2/shared/components/molecules/v2-context-menu";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { HomeGuideDrawer } from "../components/home-guide-drawer";
import { buildHomeCanvas } from "../data/homeCanvas";
import { useHomeCardMenu } from "../hooks/useHomeCardMenu";
import { useHomeCards } from "../hooks/useHomeCards";
import { useHomeExport } from "../hooks/useHomeExport";
import { useHomeGuide } from "../hooks/useHomeGuide";
import type { HomePageDesktopCanvasProps } from "./HomePage.type";

/** Trang chủ Desktop chế độ WorkflowCanvas hòa trực tiếp vào page (`SEAMLESS`). */
const TOOLBAR_BUTTON = "h-11 px-2 sm:h-7";
const CHROME_PREFIX = "workflow.";
const FLOWS_LABEL = "workflow.toolbar.flowsLabel";

export const HomePageDesktopCanvas: React.FC<HomePageDesktopCanvasProps> = (
  props,
) => {
  const { sections, onSwitchToHub } = props;
  const { t: translate } = useV2Translation();
  const { cards, actions } = useHomeCards(props);
  const canvas = React.useMemo(
    () => buildHomeCanvas(sections, cards),
    [sections, cards],
  );

  const guide = useHomeGuide(props, cards);
  const { menu, groups, openMenu, closeMenu } = useHomeCardMenu(
    actions,
    guide.openGuide,
  );
  const pdf = useHomeExport(guide.guides, canvas);

  /** Chữ của khung sơ đồ (`workflow.*`) nằm ở `v2.workflowCanvas.*`; khóa còn lại đã có tiền tố v2. */
  const t = React.useCallback(
    (key: string, fallback: string) => {
      if (key === FLOWS_LABEL) return translate("v2.home.flowsLabel");
      return translate(
        key.startsWith(CHROME_PREFIX)
          ? `v2.workflowCanvas.${key.slice(CHROME_PREFIX.length)}`
          : key,
        fallback,
      );
    },
    [translate],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <WorkflowCanvas
        canvas={canvas}
        t={t}
        cardActions={actions}
        fit="width"
        variant={WorkflowCanvasVariant.SEAMLESS}
        onCardContextMenu={openMenu}
        captureRef={pdf.captureRef}
        exportMode={pdf.exporting}
        toolbarActions={(selectedCardId) => (
          <>
            {selectedCardId && (
              <V2Button
                variant="outline"
                size="sm"
                className={TOOLBAR_BUTTON}
                leftIcon={<BookOpen className="h-3.5 w-3.5" />}
                onClick={() => void guide.openGuide(selectedCardId)}
              >
                {translate("v2.home.guide.view")}
              </V2Button>
            )}
            {onSwitchToHub && (
              <V2Button
                variant="outline"
                size="sm"
                className={TOOLBAR_BUTTON}
                leftIcon={<LayoutGrid className="h-3.5 w-3.5" />}
                onClick={onSwitchToHub}
              >
                {translate("v2.home.viewMode.hub", "Dạng bản đồ")}
              </V2Button>
            )}
            <V2Button
              variant="outline"
              size="sm"
              className={TOOLBAR_BUTTON}
              leftIcon={<Download className="h-3.5 w-3.5" />}
              isLoading={pdf.busy}
              disabled={pdf.busy}
              onClick={() => void pdf.downloadPdf()}
            >
              {translate("v2.home.guide.downloadPdf")}
            </V2Button>
          </>
        )}
      />
      <V2ContextMenu
        position={menu}
        groups={groups}
        onClose={closeMenu}
        portalContainer={menu?.container}
        autoFocus
      />
      <HomeGuideDrawer
        open={guide.open}
        guide={guide.guide}
        action={guide.cardId ? actions[guide.cardId] : undefined}
        onClose={guide.closeGuide}
        isMinimized={guide.isMinimized}
        onMinimizeChange={guide.setMinimized}
        onSelectCard={guide.openGuide}
      />
      {pdf.guideLayer}
    </div>
  );
};
