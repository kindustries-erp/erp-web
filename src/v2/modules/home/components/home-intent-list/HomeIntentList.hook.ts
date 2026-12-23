import { useEffect, useMemo, useRef, useState } from "react";
import { matchesNormalizedText } from "@/v2/shared/utils/v2SearchNormalize";
import type { HomeIntentListProps } from "./HomeIntentList.type";

/** Lọc theo từ tìm, giữ trạng thái bung/thu và cuộn tới câu được chỉ định. */
export function useHomeIntentList({
  intents,
  query = "",
  initialIntentId,
  previewCount,
}: HomeIntentListProps) {
  const [showAll, setShowAll] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () => new Set(initialIntentId ? [initialIntentId] : []),
  );
  const focusRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    if (!initialIntentId) return;
    setExpanded((prev) => new Set(prev).add(initialIntentId));
    setShowAll(true);
    focusRef.current?.scrollIntoView?.({ block: "center" });
  }, [initialIntentId]);

  const visible = useMemo(
    () =>
      intents.filter((intent) =>
        matchesNormalizedText(
          [intent.question, ...intent.keywords].join(" "),
          query,
        ),
      ),
    [intents, query],
  );

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // Đang tìm, hoặc mở từ Ctrl+K tới một câu cụ thể, thì không cắt bớt.
  const collapsed =
    previewCount !== undefined &&
    !showAll &&
    !initialIntentId &&
    !query.trim() &&
    visible.length > previewCount;
  const shown = collapsed ? visible.slice(0, previewCount) : visible;

  return {
    visible: shown,
    total: visible.length,
    collapsed,
    showAllIntents: () => setShowAll(true),
    expanded,
    toggle,
    focusRef,
  };
}
