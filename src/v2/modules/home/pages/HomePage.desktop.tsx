import * as React from "react";
import { useAppStore } from "@/core/config/appStore";
import { V2ContextMenu } from "@/v2/shared/components/molecules/v2-context-menu";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { HomeEcosystemChart } from "../components/home-ecosystem-chart";
import { LANE_TO_FLOW } from "../components/home-ecosystem-chart/homeEcosystemGraph.data";
import { HomeFlowStepper } from "../components/home-flow-stepper";
import { HomeGuideDrawer } from "../components/home-guide-drawer";
import { HomeLaneList } from "../components/home-lane-list";
import {
  HomeRecentStrip,
  type HomeRecentItem,
} from "../components/home-recent-strip";
import { HomeToolbar } from "../components/home-toolbar";
import {
  buildHomeLaneGroups,
  buildHomeStageColumns,
  buildHomeViewCards,
} from "../data/homeWorkflowView";
import { flattenMenu } from "../data/resolveHomeCards";
import { useHomeCardMenu } from "../hooks/useHomeCardMenu";
import { useHomeCards } from "../hooks/useHomeCards";
import { useHomeExport } from "../hooks/useHomeExport";
import { useHomeGuide } from "../hooks/useHomeGuide";
import type { HomePageDesktopProps } from "./HomePage.type";

export const HomePageDesktop: React.FC<HomePageDesktopProps> = (props) => {
  const { sections, onNavigate, onOpenCanvas } = props;
  const { t } = useV2Translation();
  const { cards, actions } = useHomeCards(props);
  const guide = useHomeGuide(props, cards);
  const { menu, groups, openMenu, closeMenu } = useHomeCardMenu(
    actions,
    guide.openGuide,
  );
  const pdf = useHomeExport(guide.guides);
  const openTabs = useAppStore((s) => s.openTabs);

  const [search, setSearch] = React.useState("");
  const [activeFlowId, setActiveFlowId] = React.useState<string | null>(null);
  const [activeLaneId, setActiveLaneId] = React.useState<string | null>(null);

  const viewCards = React.useMemo(
    () => buildHomeViewCards(cards, t, guide.guides),
    [cards, t, guide.guides],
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

  const recentItems = React.useMemo<HomeRecentItem[]>(() => {
    const labelByPageKey = new Map(
      flattenMenu(sections.flatMap((s) => s.items)).map((item) => [
        item.id,
        t(item.labelKey, item.fallback),
      ]),
    );
    return [...openTabs]
      .filter((tab) => tab.pageKey !== "home" && tab.pageKey !== "dashboard")
      .sort((a, b) => (b.lastActiveAt ?? 0) - (a.lastActiveAt ?? 0))
      .slice(0, 5)
      .map((tab) => ({
        id: tab.instanceId,
        label: labelByPageKey.get(tab.pageKey) ?? tab.pageKey,
        onOpen: () => onNavigate(tab.pageKey),
      }));
  }, [openTabs, sections, t, onNavigate]);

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
  const showHub = !showStepper && search.trim() === "";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <HomeToolbar
        search={search}
        onSearchChange={setSearch}
        activeFlowId={activeFlowId}
        onSelectFlow={(flowId) => {
          setActiveFlowId(flowId);
          setActiveLaneId(null);
        }}
        pdfBusy={pdf.busy}
        onDownloadPdf={() => void pdf.downloadPdf()}
        onOpenCanvas={onOpenCanvas}
      />
      {!showStepper && search.trim() === "" && (
        <HomeRecentStrip items={recentItems} />
      )}

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-1">
        {showHub && (
          <HomeEcosystemChart
            lanes={allLanes}
            actions={actions}
            activeLaneId={activeLaneId}
            onSelectLane={(laneId) => {
              const mappedFlow = laneId ? LANE_TO_FLOW[laneId] : undefined;
              if (mappedFlow) {
                setActiveFlowId(mappedFlow);
                setActiveLaneId(null);
                return;
              }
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
            onBack={() => {
              setActiveFlowId(null);
              setActiveLaneId(null);
            }}
          />
        ) : search.trim() !== "" ? (
          <HomeLaneList
            groups={filteredLanes}
            actions={actions}
            onViewGuide={(cardId) => void guide.openGuide(cardId)}
            onCardContextMenu={handleCardContextMenu}
          />
        ) : null}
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
