import { useMemo } from "react";
import type { WorkflowCardActions } from "@/v2/core/workflow";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2TopNavLabel } from "@/v2/shared/types/v2-nav.type";
import type { HomeIntentView } from "../components/home-intent-list";
import type { HomeProcessStepView } from "../components/home-process-stepper";
import { buildSectionProcess } from "../data/process/buildSectionProcess";
import { findSectionProcess } from "../data/process/sectionProcesses.data";
import {
  cardHref,
  cardLabel,
  toCardAction,
  toViewCard,
} from "../data/process/sectionProcessView";
import { hasProcessGuide } from "../data/guides/guides.data";
import { resolveHomeCards } from "../data/resolveHomeCards";
import { useHomeGuide } from "../hooks/useHomeGuide";
import { HOME_INTENT_CONTENT } from "../intents/homeIntents.data";
import { HOME_INTENT_DEFS } from "../intents/homeIntents.def";
import type { SectionProcessPageProps } from "./SectionProcessPage.type";

/** Dữ liệu trang quy trình của một phân hệ theo người xem và ngôn ngữ. */
export function useSectionProcessPage(props: SectionProcessPageProps) {
  const { group, sections, isAdmin, isImpersonating, onNavigate } = props;
  const { t, locale } = useV2Translation();
  const can = useV2PermissionChecker();
  const def = findSectionProcess(group);

  const viewer = useMemo(
    () => ({ isAdmin, isImpersonating, can }),
    [isAdmin, isImpersonating, can],
  );
  const view = useMemo(
    () =>
      def ? buildSectionProcess(def, HOME_INTENT_DEFS, sections, viewer) : null,
    [def, sections, viewer],
  );
  const homeCards = useMemo(
    () => resolveHomeCards(sections, viewer),
    [sections, viewer],
  );
  const guide = useHomeGuide({ sections, isAdmin }, homeCards);

  const model = useMemo(() => {
    if (!view || !def) return null;
    const laneId = def.sectionId ?? "";
    const all = [
      ...view.steps.flatMap((step) => step.cards),
      ...view.setup,
      ...view.legacy,
    ];
    const actions: WorkflowCardActions = Object.fromEntries(
      all.map((card) => [card.key, toCardAction(card, t, onNavigate)]),
    );
    const steps: HomeProcessStepView[] = view.steps.map((step) => ({
      id: step.id,
      status: step.status,
      title: t(`v2.home.process.${def.group}.steps.${step.id}.title`),
      desc: t(`v2.home.process.${def.group}.steps.${step.id}.desc`),
      cards: step.cards.map((card) => toViewCard(card, laneId, t)),
    }));
    const intents: HomeIntentView[] = view.intents.flatMap((intent) => {
      const content = HOME_INTENT_CONTENT[locale][intent.id];
      if (!content) return [];
      return [
        {
          id: intent.id,
          status: intent.status,
          ...content,
          targets: intent.targets.map((card) => ({
            key: card.key,
            label: cardLabel(card, t),
            href: cardHref(card),
            lockedReason: card.lock
              ? t(`v2.home.locked.${card.lock}`)
              : undefined,
            onOpen: () => onNavigate(card.target.id, card.tab),
          })),
        },
      ];
    });
    const guideIds = new Map(all.map((card) => [card.key, card.guideId]));
    return {
      actions,
      steps,
      intents,
      setup: view.setup.map((card) => toViewCard(card, laneId, t)),
      legacy: view.legacy.map((card) => toViewCard(card, laneId, t)),
      guideIds,
      /** Hành động của thẻ đang mở hướng dẫn (theo id thẻ Trang chủ). */
      guideAction: (guideId: string | null) => {
        const card = all.find((c) => c.guideId === guideId);
        return card ? actions[card.key] : undefined;
      },
    };
  }, [view, def, t, locale, onNavigate]);

  const sectionTitle = view?.titleKey
    ? t(view.titleKey)
    : formatV2TopNavLabel(
        t(view?.section?.labelKey ?? "", view?.section?.fallback ?? ""),
      );
  return {
    view,
    viewer,
    known: Boolean(def),
    hasAccess: view?.hasAccess ?? false,
    hasGuide: hasProcessGuide(group),
    title: t("v2.home.process.title", { section: sectionTitle }),
    model,
    guide,
    openGuide: (cardKey: string) => {
      const guideId = model?.guideIds.get(cardKey);
      if (guideId) void guide.openGuide(guideId);
    },
  };
}
