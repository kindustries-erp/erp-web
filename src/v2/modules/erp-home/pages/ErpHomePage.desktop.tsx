import * as React from "react";
import { BookOpen, Download } from "lucide-react";
import { WorkflowCanvas } from "@/v2/core/workflow";
import { V2Button } from "@/v2/shared/components";
import { V2ContextMenu } from "@/v2/shared/components/molecules/v2-context-menu";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { ErpHomeGuideDrawer } from "../components/erp-home-guide-drawer";
import { buildErpHomeCanvas } from "../data/erpHomeCanvas";
import { useErpHomeCardMenu } from "../hooks/useErpHomeCardMenu";
import { useErpHomeCards } from "../hooks/useErpHomeCards";
import { useErpHomeExport } from "../hooks/useErpHomeExport";
import { useErpHomeGuide } from "../hooks/useErpHomeGuide";
import type { ErpHomePageProps } from "./ErpHomePage.type";

/** Từ sm trở lên thấp như các nút khác trên thanh công cụ. */
const TOOLBAR_BUTTON = "h-11 px-2 sm:h-7";
const CHROME_PREFIX = "workflow.";
const FLOWS_LABEL = "workflow.toolbar.flowsLabel";

export const ErpHomePageDesktop: React.FC<ErpHomePageProps> = (props) => {
  const { sections } = props;
  const { t: translate } = useV2Translation();
  const { cards, actions } = useErpHomeCards(props);
  const canvas = React.useMemo(
    () => buildErpHomeCanvas(sections, cards),
    [sections, cards],
  );

  const guide = useErpHomeGuide(props, cards);
  const { menu, groups, openMenu, closeMenu } = useErpHomeCardMenu(
    actions,
    guide.openGuide,
  );
  const pdf = useErpHomeExport(canvas, guide.guides);

  /** Chữ của khung sơ đồ (`workflow.*`) nằm ở `v2.workflowCanvas.*`; khóa còn lại đã có tiền tố v2. */
  const t = React.useCallback(
    (key: string, fallback: string) => {
      if (key === FLOWS_LABEL) return translate("v2.erpHome.flowsLabel");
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
    <>
      <WorkflowCanvas
        canvas={canvas}
        t={t}
        cardActions={actions}
        fit="width"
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
                {translate("v2.erpHome.guide.view")}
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
              {translate("v2.erpHome.guide.downloadPdf")}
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
      <ErpHomeGuideDrawer
        open={guide.open}
        guide={guide.guide}
        action={guide.cardId ? actions[guide.cardId] : undefined}
        onClose={guide.closeGuide}
        isMinimized={guide.isMinimized}
        onMinimizeChange={guide.setMinimized}
        onSelectCard={guide.openGuide}
      />
      {pdf.guideLayer}
    </>
  );
};
