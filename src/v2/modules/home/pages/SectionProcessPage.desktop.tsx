import * as React from "react";
import { BookOpen } from "lucide-react";
import { WorkflowCanvas, WorkflowCanvasVariant } from "@/v2/core/workflow";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components";
import { V2ContextMenu } from "@/v2/shared/components/molecules/v2-context-menu";
import { HomeIntentDetail } from "../components/home-intent-detail";
import { HomeIntentPicker } from "../components/home-intent-picker";
import { useHomeCanvasT } from "../hooks/useHomeCanvasT";
import { useHomeCardMenu } from "../hooks/useHomeCardMenu";
import { useSectionProcessPageDesktop } from "./SectionProcessPage.desktop.hook";
import type { SectionProcessPageDesktopProps } from "./SectionProcessPage.type";

const STATUS_VARIANT = {
  available: "success",
  partial: "secondary",
  missing: "warning",
} as const;

/** Trang quy trình trên desktop: ô chọn việc muốn làm, sơ đồ trái sang phải và khung các bước. */
export const SectionProcessPageDesktop: React.FC<
  SectionProcessPageDesktopProps
> = (props) => {
  const { t, intents } = props;
  const state = useSectionProcessPageDesktop(props);
  const canvasT = useHomeCanvasT("v2.home.process.flowsLabel");
  const { menu, groups, openMenu, closeMenu } = useHomeCardMenu(
    state.actions,
    state.openGuide,
  );
  const active = state.activeIntent;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <HomeIntentPicker
        intents={intents}
        value={active?.id ?? null}
        onChange={state.pick}
        className="w-full max-w-xl"
      />
      <div
        className="flex min-h-0 flex-1 flex-col"
        data-testid="process-canvas"
        data-active-intent={active?.id ?? ""}
      >
        <WorkflowCanvas
          canvas={state.canvas}
          t={canvasT}
          cardActions={state.actions}
          fit="width"
          variant={WorkflowCanvasVariant.SEAMLESS}
          activeFlowId={active?.id ?? null}
          onActiveFlowChange={state.pick}
          onCardContextMenu={openMenu}
          toolbarActions={(selectedCardId) =>
            state.hasGuide(selectedCardId) && (
              <V2Button
                variant="outline"
                size="sm"
                className="h-11 px-2 sm:h-7"
                leftIcon={<BookOpen className="h-3.5 w-3.5" />}
                onClick={() =>
                  selectedCardId && state.openGuide(selectedCardId)
                }
              >
                {t("v2.home.guide.view")}
              </V2Button>
            )
          }
        />
      </div>
      {active && (
        <section
          className="max-h-56 shrink-0 space-y-3 overflow-y-auto rounded-md border border-border bg-card p-3"
          aria-label={active.question}
          data-testid="process-intent-detail"
        >
          <div className="flex items-start justify-between gap-2">
            <V2Text as="h2" variant="body-sm" weight="semibold">
              {active.question}
            </V2Text>
            <V2Badge
              variant={STATUS_VARIANT[active.status]}
              className="shrink-0"
            >
              {t(`v2.home.process.status.${active.status}`)}
            </V2Badge>
          </div>
          <HomeIntentDetail intent={active} />
        </section>
      )}
      <V2ContextMenu
        position={menu}
        groups={groups}
        onClose={closeMenu}
        portalContainer={menu?.container}
        autoFocus
      />
    </div>
  );
};
