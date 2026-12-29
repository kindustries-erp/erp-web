import { useCallback, useMemo, useState } from "react";
import { resolveCompanyGroups } from "../data/process/companyGroups";
import {
  buildSectionProcessCanvas,
  resolveProcessSources,
} from "../data/process/sectionProcessCanvas";
import { toCanvasActions } from "../data/process/sectionProcessView";
import type { SectionProcessPageDesktopProps } from "./SectionProcessPage.type";

/** Sơ đồ quy trình của phân hệ và câu "Tôi muốn…" đang làm nổi. */
export function useSectionProcessPageDesktop({
  view,
  viewer,
  sections,
  intents,
  intentId,
  onIntentChange,
  onNavigate,
  onViewGuide,
  t,
}: SectionProcessPageDesktopProps) {
  // Câu đang chọn: theo `?intent=` khi URL đổi, còn lại do người dùng chọn tại chỗ.
  const [picked, setPicked] = useState<string | null>(intentId ?? null);
  const [seenIntentId, setSeenIntentId] = useState(intentId);
  if (seenIntentId !== intentId) {
    setSeenIntentId(intentId);
    setPicked(intentId ?? null);
  }
  const pick = useCallback(
    (id: string | null) => {
      setPicked(id);
      onIntentChange?.(id);
    },
    [onIntentChange],
  );

  const built = useMemo(() => {
    const sources = resolveProcessSources(
      view.section?.id ?? "",
      resolveCompanyGroups(sections, viewer),
    );
    return buildSectionProcessCanvas(
      view,
      sources,
      Object.fromEntries(intents.map((i) => [i.id, i.question])),
    );
  }, [view, sections, viewer, intents]);

  const actions = useMemo(
    () => toCanvasActions(built, t, onNavigate),
    [built, t, onNavigate],
  );

  const activeIntent = intents.find((intent) => intent.id === picked) ?? null;

  return {
    canvas: built.canvas,
    actions,
    activeIntent,
    pick,
    /** Mở hướng dẫn của thẻ trên sơ đồ (thẻ nguồn và thẻ khóa không có hướng dẫn). */
    openGuide: (nodeId: string) => {
      const card = built.cards.get(nodeId);
      if (card) onViewGuide(card.key);
    },
    hasGuide: (nodeId: string | null) =>
      Boolean(nodeId && built.cards.get(nodeId)?.guideId),
  };
}
