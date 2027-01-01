import * as React from "react";
import { V2MiniViewCard } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { useV2Fx570Shortcuts } from "@/v2/shared/hooks/useV2Fx570Shortcuts";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";

/**
 * Host render tất cả các thẻ Mini View đang mở ở cấp app root,
 * hoàn toàn độc lập với vòng đời chuyển trang (không cần keep-alive cả page).
 */
export const V2MiniViewHost: React.FC = () => {
  useV2Fx570Shortcuts();
  const entries = useV2MiniViewStore((s) => s.entries);
  const order = useV2MiniViewStore((s) => s.order);
  const closeMiniView = useV2MiniViewStore((s) => s.closeMiniView);

  const visibleEntries = React.useMemo(
    () =>
      order
        .map((id) => entries[id])
        .filter(
          (e): e is NonNullable<typeof e> => Boolean(e) && !e.isMinimized,
        ),
    [entries, order],
  );

  // Chỉ Escape đóng thẻ không Pin ở trên cùng khi không có modal/drawer modal chặn trên nó
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const topUnpinned = [...visibleEntries]
        .sort((a, b) => b.zIndex - a.zIndex)
        .find((entry) => !entry.isPinned);
      if (!topUnpinned) return;
      if (document.querySelector("[data-v2-sheet-overlay]")) return;
      closeMiniView(topUnpinned.instanceId);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visibleEntries, closeMiniView]);

  if (visibleEntries.length === 0) return null;

  return (
    <div data-testid="v2-mini-view-host">
      {visibleEntries.map((entry) => (
        <V2MiniViewCard key={entry.instanceId} entry={entry} />
      ))}
    </div>
  );
};
