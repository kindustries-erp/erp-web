import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  buildGuideSteps,
  resolveGuidePosition,
  toGuideCards,
} from "../data/guides/buildGuideView";
import type { GuideStepSource } from "../data/guides/guide.type";
import { loadProcessGuide } from "../data/guides/guides.data";
import { cardHref } from "../data/process/sectionProcessView";
import { buildMenuIndex, resolveCardTarget } from "../data/resolveHomeCards";
import type { ProcessGuideContentProps } from "./ProcessGuideContent.type";

/** Lưu đồ, các bước và vị trí đang xem của trang hướng dẫn quy trình. */
export function useProcessGuideContent(props: ProcessGuideContentProps) {
  const { group, sections, viewer, onNavigate, onPositionChange } = props;
  const { intentId, flowId, stepId, stepCards } = props;
  const { t, locale } = useV2Translation();
  const [zoomId, setZoomId] = React.useState<string | null>(null);
  const guide = useQuery({
    queryKey: ["v2", "home", "process-guide", group],
    queryFn: () => loadProcessGuide(group),
    staleTime: Infinity,
  });
  const source = guide.data;
  const position = React.useMemo(
    () =>
      source
        ? resolveGuidePosition(source.flows, { intentId, flowId, stepId })
        : null,
    [source, intentId, flowId, stepId],
  );
  const flow = position?.flow;

  const steps = React.useMemo(() => {
    if (!source || !flow) return [];
    const menu = buildMenuIndex(sections);
    return buildGuideSteps(
      flow,
      source,
      locale,
      ({ card, permission }: GuideStepSource) => {
        const resolved = resolveCardTarget(menu, card, viewer);
        if (!resolved) return undefined;
        const { target } = resolved;
        const lock =
          resolved.lock ?? (viewer.can(permission) ? undefined : "permission");
        return {
          label: t("v2.home.process.openTarget", {
            title: t(target.labelKey, target.fallback),
          }),
          href: cardHref({ target, tab: card.tab }),
          onOpen: () => onNavigate(target.id, card.tab),
          lockedReason: lock && t(`v2.home.locked.${lock}`),
        };
      },
    );
  }, [source, flow, sections, viewer, locale, t, onNavigate]);

  const others = React.useMemo(() => {
    const shown = new Set(
      source?.flows.flatMap((f) =>
        Object.values(f.steps).flatMap(({ card }) => [card.id, card.v2Id]),
      ),
    );
    return stepCards.filter(
      (card, i) =>
        !shown.has(card.target.id) &&
        stepCards.findIndex((c) => c.target.id === card.target.id) === i,
    );
  }, [source, stepCards]);

  // Đến từ "Tôi muốn…", Ctrl+K hoặc link chia sẻ: kéo tới thẻ của bước. Bấm trên sơ đồ thì khung ảnh đã mở.
  const activeId = position?.stepId ?? null;
  const zoomed = React.useRef(false);
  React.useEffect(() => {
    if (!activeId || !flow || zoomed.current) return;
    document
      .querySelector(`[data-guide-card="${flow.id}/${activeId}"]`)
      ?.scrollIntoView?.({ block: "center" });
  }, [activeId, flow]);

  const move = (nextStep: string | null, nextFlow = flow?.id) => {
    if (nextFlow) onPositionChange?.({ flowId: nextFlow, stepId: nextStep });
  };
  return {
    locale,
    flows: source?.flows ?? [],
    flow,
    text: flow?.text[locale],
    isError: guide.isError,
    retry: guide.refetch,
    steps,
    cards: React.useMemo(() => toGuideCards(steps), [steps]),
    others,
    activeId,
    zoomId,
    intent: position?.intentMatched
      ? undefined
      : props.intents.find((i) => i.id === intentId),
    pickFlow: (id: string) => move(null, id),
    zoom: (id: string | null) => {
      zoomed.current = id !== null;
      setZoomId(id);
      if (id) move(id);
    },
  };
}
