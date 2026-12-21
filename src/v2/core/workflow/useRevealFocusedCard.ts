import { useCallback, type FocusEvent } from "react";
import { useReactFlow, useStoreApi } from "@xyflow/react";

import { WORKFLOW_NODE_WIDTH } from "./workflowTypes";

/** Dùng bàn phím tới thẻ nằm ngoài khung thì kéo sơ đồ tới thẻ đó, giữ nguyên mức phóng. */
export function useRevealFocusedCard() {
  const { getNode, getViewport, setCenter } = useReactFlow();
  const store = useStoreApi();

  return useCallback(
    (event: FocusEvent<HTMLElement>) => {
      const target = event.target as HTMLElement;
      const id = target.closest(".react-flow__node")?.getAttribute("data-id");
      const node = id ? getNode(id) : undefined;
      if (!node || !target.matches(":focus-visible")) return;

      const { x, y, zoom } = getViewport();
      const { width, height } = store.getState();
      const nodeHeight = node.measured?.height ?? 0;
      const left = node.position.x * zoom + x;
      const top = node.position.y * zoom + y;
      const isVisible =
        left >= 0 &&
        top >= 0 &&
        left + WORKFLOW_NODE_WIDTH * zoom <= width &&
        top + nodeHeight * zoom <= height;
      if (isVisible) return;
      void setCenter(
        node.position.x + WORKFLOW_NODE_WIDTH / 2,
        node.position.y + nodeHeight / 2,
        { zoom },
      );
    },
    [getNode, getViewport, setCenter, store],
  );
}
