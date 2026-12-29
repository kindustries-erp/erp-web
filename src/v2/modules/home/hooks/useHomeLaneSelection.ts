import { useCallback, useState } from "react";
import { LANE_TO_FLOW } from "../components/home-ecosystem-chart/homeEcosystemGraph.data";
import { findSectionProcessBySection } from "../data/process/sectionProcesses.data";

/**
 * Phân hệ hoặc luồng đang xem trên bản đồ Trang chủ. Phân hệ đã có trang quy
 * trình thì mở trang đó; còn lại lọc tại chỗ theo luồng hoặc theo phân hệ.
 */
export function useHomeLaneSelection(onOpenProcess?: (group: string) => void) {
  const [activeFlowId, setActiveFlowId] = useState<string | null>(null);
  const [activeLaneId, setActiveLaneId] = useState<string | null>(null);

  const selectFlow = useCallback((flowId: string | null) => {
    setActiveFlowId(flowId);
    setActiveLaneId(null);
  }, []);

  const selectLane = useCallback(
    (laneId: string | null) => {
      const process = laneId ? findSectionProcessBySection(laneId) : undefined;
      if (process && onOpenProcess) {
        onOpenProcess(process.group);
        return;
      }
      const mappedFlow = laneId ? LANE_TO_FLOW[laneId] : undefined;
      if (mappedFlow) {
        selectFlow(mappedFlow);
        return;
      }
      setActiveLaneId(laneId);
      if (laneId) setActiveFlowId(null);
    },
    [onOpenProcess, selectFlow],
  );

  const reset = useCallback(() => selectFlow(null), [selectFlow]);

  return { activeFlowId, activeLaneId, selectFlow, selectLane, reset };
}
