import React from "react";
import { describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { ReactFlowProvider } from "@xyflow/react";

import { useWorkflowGraph } from "./useWorkflowGraph";
import { useWorkflowTheme } from "./useWorkflowTheme";
import type { WorkflowCardActions } from "./workflowCardAction.type";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

const text = (fallback: string) => ({ key: fallback, fallback });
const CANVAS: WorkflowCanvasDefinition = {
  id: "demo",
  title: text("Demo"),
  description: text("Demo"),
  flows: [
    {
      id: "pay",
      letter: "A",
      color: "#059669",
      title: text("Thu tiền"),
      description: text("Thu tiền"),
    },
  ],
  lanes: [],
  columns: [
    { id: "c", title: text("Cột"), x: 0, y: 0, width: 900, height: 300 },
  ],
  nodes: [
    { id: "a", kind: "module", title: text("A"), x: 20, y: 60 },
    { id: "b", kind: "module", title: text("B"), x: 300, y: 60 },
    { id: "c", kind: "module", title: text("C"), x: 600, y: 60 },
  ],
  edges: [
    { id: "a__b", source: "a", target: "b", flows: ["pay"] },
    { id: "b__c", source: "b", target: "c" },
  ],
};

const t = (_key: string, fallback: string) => fallback;
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <ReactFlowProvider>{children}</ReactFlowProvider>
);
const click = (id: string) =>
  [{} as React.MouseEvent, { id, type: "workflow-card" } as never] as const;

function setup(props: {
  activeFlowId?: string | null;
  onActiveFlowChange?: (id: string | null) => void;
  cardActions?: WorkflowCardActions;
}) {
  return renderHook(
    (p: typeof props) => {
      const theme = useWorkflowTheme(false);
      return useWorkflowGraph({
        canvas: CANVAS,
        t,
        showRead: false,
        exportMode: false,
        theme,
        ...p,
      });
    },
    { wrapper, initialProps: props },
  );
}

describe("useWorkflowGraph: làm nổi luồng", () => {
  it("không truyền activeFlowId: sơ đồ tự giữ luồng và thẻ đang chọn như cũ", () => {
    const { result } = setup({});
    expect(result.current.focus).toBeNull();

    act(() => result.current.updateFocus({ kind: "flow", id: "pay" }));
    expect(result.current.focus).toEqual({ kind: "flow", id: "pay" });

    act(() => result.current.handleNodeClick(...click("b")));
    expect(result.current.focus).toEqual({ kind: "node", id: "b" });
    act(() => result.current.handleNodeClick(...click("b")));
    expect(result.current.focus).toBeNull();
  });

  it("thẻ khóa không nhận bấm: không chọn, thẻ khác vẫn chọn được", () => {
    const { result } = setup({
      cardActions: { b: { locked: true }, c: { href: "/c" } },
    });
    act(() => result.current.handleNodeClick(...click("b")));
    expect(result.current.focus).toBeNull();
    act(() => result.current.handleNodeClick(...click("c")));
    expect(result.current.focus).toEqual({ kind: "node", id: "c" });
  });

  it("host truyền activeFlowId: luồng đó được làm nổi, đổi prop thì đổi theo", () => {
    const { result, rerender } = setup({ activeFlowId: "pay" });
    expect(result.current.focus).toEqual({ kind: "flow", id: "pay" });

    rerender({ activeFlowId: null });
    expect(result.current.focus).toBeNull();
  });

  it("luồng không có trên sơ đồ thì không làm mờ gì", () => {
    const { result } = setup({ activeFlowId: "unknown" });
    expect(result.current.focus).toBeNull();
  });

  it("chọn luồng trên thanh công cụ chỉ báo cho host, không tự giữ", () => {
    const onActiveFlowChange = vi.fn();
    const { result } = setup({ activeFlowId: null, onActiveFlowChange });

    act(() => result.current.updateFocus({ kind: "flow", id: "pay" }));
    expect(onActiveFlowChange).toHaveBeenCalledWith("pay");
    expect(result.current.focus).toBeNull();
  });

  it("bấm thẻ hoặc nền khi host đang giữ luồng: báo host bỏ luồng", () => {
    const onActiveFlowChange = vi.fn();
    const { result, rerender } = setup({
      activeFlowId: "pay",
      onActiveFlowChange,
    });

    act(() => result.current.handleNodeClick(...click("c")));
    expect(onActiveFlowChange).toHaveBeenLastCalledWith(null);
    rerender({ activeFlowId: null, onActiveFlowChange });
    expect(result.current.focus).toEqual({ kind: "node", id: "c" });

    act(() => result.current.handlePaneClick());
    expect(result.current.focus).toBeNull();
  });
});
