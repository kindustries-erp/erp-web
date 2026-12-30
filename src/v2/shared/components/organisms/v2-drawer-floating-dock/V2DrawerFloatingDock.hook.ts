import * as React from "react";
import { canReadMiniViewDoc } from "@/v2/shared/context/miniViewPermissions";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";

/** Nút chat nổi trên trang: `raised` khi nằm trên thanh phân trang, `null` khi không có. */
export function useFloatingChatLauncher(
  enabled: boolean,
): "default" | "raised" | null {
  const [launcher, setLauncher] = React.useState<"default" | "raised" | null>(
    null,
  );

  React.useEffect(() => {
    if (!enabled || typeof document === "undefined") {
      setLauncher(null);
      return;
    }
    const check = () => {
      const value = document
        .querySelector("[data-v2-floating-chat-launcher]")
        ?.getAttribute("data-v2-floating-chat-launcher");
      setLauncher(!value ? null : value === "raised" ? "raised" : "default");
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [enabled]);

  return launcher;
}

export function useMinimizedDockItems() {
  const entries = useV2DrawerDockStore((s) => s.entries);
  const miniEntries = useV2MiniViewStore((s) => s.entries);
  const restoreMini = useV2MiniViewStore((s) => s.restoreMiniView);
  const closeMini = useV2MiniViewStore((s) => s.closeMiniView);

  return React.useMemo(() => {
    const dockItems = Object.values(entries)
      .filter((e) => e.isMinimized)
      .sort((a, b) => a.minimizedAt - b.minimizedAt)
      .map((e) => ({
        id: e.id,
        title: e.title,
        restore: () => e.restore(false),
        close: e.close,
        canMaximize: true,
        canClose: true,
      }));
    const miniItems = Object.values(miniEntries)
      .filter((e) => e.isMinimized)
      .map((e) => {
        const canOpenFull =
          canReadMiniViewDoc(e.docType) &&
          (e.docType !== "generic" || Boolean(e.onOpenFull));
        return {
          id: e.instanceId,
          title: e.title,
          restore: (maximize?: boolean) => {
            if (maximize && canOpenFull) {
              closeMini(e.instanceId);
              if (e.docType === "generic" && e.onOpenFull) {
                e.onOpenFull();
                return;
              }
              useV2GlobalDocumentDrawerStore.getState().openGlobalDocument({
                docType: e.docType,
                recordId: e.recordId,
              });
              return;
            }
            restoreMini(e.instanceId);
          },
          close: () => closeMini(e.instanceId),
          canMaximize: canOpenFull,
          canClose: !e.isPinned,
        };
      });
    return [...dockItems, ...miniItems];
  }, [entries, miniEntries, restoreMini, closeMini]);
}
