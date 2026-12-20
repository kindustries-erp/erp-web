import * as React from "react";
import { V2ContextMenu } from "@/v2/shared/components/molecules/v2-context-menu";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { HomeEcosystemChart } from "../components/home-ecosystem-chart";
import { HomeFlowStepper } from "../components/home-flow-stepper";
import { HomeGuideDrawer } from "../components/home-guide-drawer";
import { HomeLaneList } from "../components/home-lane-list";
import { HomeToolbar } from "../components/home-toolbar";
import {
  buildHomeLaneGroups,
  buildHomeStageColumns,
  buildHomeViewCards,
  getFlowLaneIds,
} from "../data/homeWorkflowView";
import { useHomeCardMenu } from "../hooks/useHomeCardMenu";
import { useHomeCards } from "../hooks/useHomeCards";
import { useHomeExport } from "../hooks/useHomeExport";
import { useHomeGuide } from "../hooks/useHomeGuide";
import type { HomePageProps } from "./HomePage.type";

export const HomePageDesktop: React.FC<HomePageProps> = (props) => {
  const { sections } = props;
  const { t } = useV2Translation();
  const { cards, actions } = useHomeCards(props);
  const guide = useHomeGuide(props, cards);
  const { menu, groups, openMenu, closeMenu } = useHomeCardMenu(
    actions,
    guide.openGuide,
  );
  const pdf = useHomeExport(guide.guides);

  const [search, setSearch] = React.useState("");
  const [activeFlowId, setActiveFlowId] = React.useState<string | null>(null);
  const [activeLaneId, setActiveLaneId] = React.useState<string | null>(null);

  const viewCards = React.useMemo(
    () => buildHomeViewCards(cards, t, guide.guides),
    [cards, t, guide.guides],
  );
  const activeFlowLaneIds = React.useMemo(
    () => (activeFlowId ? getFlowLaneIds(activeFlowId) : null),
    [activeFlowId],
  );
  const allLanes = React.useMemo(
    () => buildHomeLaneGroups(sections, viewCards, "", t),
    [sections, viewCards, t],
  );
  const filteredLanes = React.useMemo(
    () => buildHomeLaneGroups(sections, viewCards, search, t),
    [sections, viewCards, search, t],
  );
  const stageColumns = React.useMemo(
    () =>
      buildHomeStageColumns(viewCards, search, t, {
        laneId: activeLaneId,
        flowId: activeFlowId,
      }),
    [viewCards, search, t, activeLaneId, activeFlowId],
  );

  const activeLaneTitle = React.useMemo(
    () => allLanes.find((l) => l.id === activeLaneId)?.title ?? null,
    [allLanes, activeLaneId],
  );

  const handleCardContextMenu = React.useCallback(
    (cardId: string, event: React.MouseEvent<HTMLElement>) => {
      openMenu({
        cardId,
        x: event.clientX,
        y: event.clientY,
        container: null,
      });
    },
    [openMenu],
  );

  const showStepper = Boolean(activeFlowId || activeLaneId);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5">
      <HomeToolbar
        search={search}
        onSearchChange={setSearch}
        activeFlowId={activeFlowId}
        onSelectFlow={(flowId) => {
          setActiveFlowId(flowId);
          if (flowId) setActiveLaneId(null);
        }}
        activeLaneId={activeLaneId}
        activeLaneTitle={activeLaneTitle}
        onClearLane={() => setActiveLaneId(null)}
        pdfBusy={pdf.busy}
        onDownloadPdf={() => void pdf.downloadPdf()}
      />

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-1">
        {search.trim() === "" && (
          <HomeEcosystemChart
            lanes={allLanes}
            activeLaneId={activeLaneId}
            highlightedLaneIds={activeFlowLaneIds}
            onSelectLane={(laneId) => {
              setActiveLaneId(laneId);
              if (laneId) setActiveFlowId(null);
            }}
          />
        )}

        {showStepper ? (
          <HomeFlowStepper
            title={activeLaneTitle}
            stages={stageColumns}
            actions={actions}
            onViewGuide={(cardId) => void guide.openGuide(cardId)}
            onCardContextMenu={handleCardContextMenu}
          />
        ) : (
          <HomeLaneList
            groups={filteredLanes}
            actions={actions}
            onViewGuide={(cardId) => void guide.openGuide(cardId)}
            onCardContextMenu={handleCardContextMenu}
          />
        )}
      </div>

      <V2ContextMenu
        position={menu}
        groups={groups}
        onClose={closeMenu}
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
