import { useEffect } from "react";
import { useV2TabPanelIsActive } from "@/v2/shared/components/molecules/v2-tab-panel/V2PageTabs.context";
import { useV2SelectionSummaryStore } from "@/v2/shared/stores/useV2SelectionSummaryStore";
import type { V2SelectionSummaryPayload } from "@/v2/shared/stores/useV2SelectionSummaryStore";

export interface V2SelectionSummaryPublishInput extends V2SelectionSummaryPayload {
  visible: boolean;
}

/**
 * Đẩy tổng các dòng đã chọn lên footer (status bar). Khi bảng hiển thị ẩn chip
 * hoặc unmount thì xóa tổng của chính bảng đó.
 */
export const useV2PublishSelectionSummary = (
  owner: string,
  summary: V2SelectionSummaryPublishInput,
) => {
  const { count, metrics, primaryKey } = summary;
  // Bảng ở tab ẩn (keepAlive) không được đẩy tổng lên footer
  const isActivePanel = useV2TabPanelIsActive();
  const visible = summary.visible && isActivePanel;

  useEffect(() => {
    const { setSummary, clearSummary } = useV2SelectionSummaryStore.getState();
    if (!visible) {
      clearSummary(owner);
      return;
    }
    setSummary(owner, { count, metrics, primaryKey });
  }, [owner, visible, count, metrics, primaryKey]);

  useEffect(
    () => () => useV2SelectionSummaryStore.getState().clearSummary(owner),
    [owner],
  );
};
