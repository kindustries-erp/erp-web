import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ReactFlowProvider, type NodeProps } from "@xyflow/react";
import { V2TraceNode } from "./V2TraceNode";
import "../../traceability.locale";
import type {
  TraceDocFlowNode,
  TraceNodeData,
} from "../../types/traceability.flow.type";
import {
  TraceabilityLayoutDirection,
  type TraceabilityNode,
} from "../../types/traceability.type";

const node = (over: Partial<TraceabilityNode> = {}): TraceabilityNode => ({
  id: "doc-1",
  docType: "BANK_TXN",
  docNo: "UNC-001",
  title: "Chuyển khoản thanh toán",
  amount: 1000,
  status: "Đã duyệt",
  isCurrent: false,
  depth: 1,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
  ...over,
});

const renderNode = (
  data: Partial<TraceNodeData> & { node: TraceabilityNode },
  selected = false,
) => {
  const props = {
    id: data.node.id,
    type: "traceabilityNode",
    selected,
    data: { allowEdit: false, actions: {}, ...data },
  } as unknown as NodeProps<TraceDocFlowNode>;
  return render(
    <ReactFlowProvider>
      <V2TraceNode {...props} />
    </ReactFlowProvider>,
  );
};

describe("V2TraceNode", () => {
  it("renders header, body and footer with expand button", () => {
    renderNode({ node: node() });
    expect(
      screen.getByTestId("v2-trace-node-category-header"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-node-body")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-node-footer")).toBeInTheDocument();
    expect(screen.getByTestId("v2-trace-node-expand-btn")).toBeInTheDocument();
    expect(screen.getByText("UNC-001")).toBeInTheDocument();
    expect(screen.getByText("UNC")).toBeInTheDocument();
  });

  it("toggles node detail expansion via footer button and shows detail rows when expanded", () => {
    const onToggleExpand = vi.fn();
    const { rerender } = renderNode({
      node: node({ metadata: { note: "Thu tiền khách" } }),
      isExpanded: false,
      onToggleExpand,
    });
    expect(screen.queryByTestId("v2-trace-node-details")).toBeNull();

    fireEvent.click(screen.getByTestId("v2-trace-node-expand-btn"));
    expect(onToggleExpand).toHaveBeenCalledWith("doc-1");

    const props = {
      id: "doc-1",
      type: "traceabilityNode",
      selected: false,
      data: {
        allowEdit: false,
        actions: {},
        node: node({ metadata: { note: "Thu tiền khách" } }),
        isExpanded: true,
        onToggleExpand,
      },
    } as unknown as NodeProps<TraceDocFlowNode>;
    rerender(
      <ReactFlowProvider>
        <V2TraceNode {...props} />
      </ReactFlowProvider>,
    );
    expect(screen.getByTestId("v2-trace-node-details")).toBeInTheDocument();
    expect(screen.getByText("Thu tiền khách")).toBeInTheDocument();
  });

  it("renders branch summary pill in footer when branch group is collapsed", () => {
    const onExpandGroup = vi.fn();
    renderNode({
      node: node(),
      collapsedChildrenCount: 3,
      collapsedGroupId: "branch-group-doc-1",
      onExpandGroup,
    });
    const branchBtn = screen.getByText("+3 liên kết");
    fireEvent.click(branchBtn);
    expect(onExpandGroup).toHaveBeenCalledWith("branch-group-doc-1");
  });

  it("renders dynamic handle roles for start, middle and end nodes", () => {
    const { container, rerender } = renderNode({
      node: node(),
      handleRole: "start",
      direction: TraceabilityLayoutDirection.HORIZONTAL,
    });
    expect(
      container.querySelectorAll('[data-handle-role="start"].source'),
    ).toHaveLength(3);
    expect(container.querySelector('[data-handleid="left"]')).toBeNull();
    expect(
      container.querySelectorAll('[data-handle-role="start"].target'),
    ).toHaveLength(0);

    rerender(
      <ReactFlowProvider>
        <V2TraceNode
          {...({
            id: "doc-1",
            type: "traceabilityNode",
            selected: false,
            data: {
              allowEdit: false,
              actions: {},
              node: node(),
              handleRole: "start",
              direction: TraceabilityLayoutDirection.VERTICAL,
            },
          } as unknown as NodeProps<TraceDocFlowNode>)}
        />
      </ReactFlowProvider>,
    );
    expect(
      container.querySelectorAll('[data-handle-role="start"].source'),
    ).toHaveLength(3);
    expect(container.querySelector('[data-handleid="top"]')).toBeNull();

    const endProps = {
      id: "doc-1",
      type: "traceabilityNode",
      selected: false,
      data: { allowEdit: false, actions: {}, node: node(), handleRole: "end" },
    } as unknown as NodeProps<TraceDocFlowNode>;
    rerender(
      <ReactFlowProvider>
        <V2TraceNode {...endProps} />
      </ReactFlowProvider>,
    );
    expect(
      container.querySelectorAll('[data-handle-role="end"].target'),
    ).toHaveLength(4);
  });

  it("opens the document on double click", () => {
    const onOpenDocument = vi.fn();
    renderNode({ node: node(), actions: { onOpenDocument } });
    fireEvent.doubleClick(screen.getByText("UNC-001"));
    expect(onOpenDocument).toHaveBeenCalledWith(
      expect.objectContaining({ id: "doc-1" }),
    );
  });

  it("does not open a journal entry", () => {
    const onOpenDocument = vi.fn();
    renderNode({
      node: node({ docType: "JOURNAL_ENTRY", docNo: "GL-1" }),
      actions: { onOpenDocument },
    });
    fireEvent.doubleClick(screen.getByText("GL-1"));
    expect(onOpenDocument).not.toHaveBeenCalled();
  });

  it("opens a manual settlement for editing only when editing is allowed", () => {
    const onEditManualSettlement = vi.fn();
    const manual = node({ id: "manual-9", title: "Chi khác" });
    const { unmount } = renderNode({
      node: manual,
      actions: { onEditManualSettlement },
    });
    fireEvent.doubleClick(screen.getByText("UNC-001"));
    expect(onEditManualSettlement).not.toHaveBeenCalled();
    unmount();

    renderNode({
      node: manual,
      allowEdit: true,
      actions: { onEditManualSettlement },
    });
    fireEvent.doubleClick(screen.getByText("UNC-001"));
    expect(onEditManualSettlement).toHaveBeenCalledTimes(1);
  });

  it("shows the unlink action only for a direct link while editing", () => {
    const onUnlinkNode = vi.fn();
    renderNode({ node: node(), allowEdit: true, actions: { onUnlinkNode } });
    fireEvent.click(
      screen.getByRole("button", { name: "Gỡ liên kết chứng từ này" }),
    );
    expect(onUnlinkNode).toHaveBeenCalledWith(
      expect.objectContaining({ id: "doc-1" }),
    );
  });

  it("hides the unlink action for a second-level document", () => {
    renderNode({
      node: node({ depth: 2 }),
      allowEdit: true,
      actions: { onUnlinkNode: vi.fn() },
    });
    expect(
      screen.queryByRole("button", { name: "Gỡ liên kết chứng từ này" }),
    ).toBeNull();
  });

  it("hides amount and shows a lock for a restricted document", () => {
    renderNode({ node: node({ restricted: true, requiredResource: "bank" }) });
    expect(screen.getByText("***")).toBeInTheDocument();
    expect(screen.getByText("Chứng từ bảo mật")).toBeInTheDocument();
  });

  it("renders VỤ VIỆC GARAGE title, PDV badge, plate, and Phải thu/Phải trả in compact body", () => {
    renderNode({
      node: node({
        docType: "GARAGE_CASE",
        docNo: "GR-PDV2611-0035",
        partnerName: "HỒ THỊ THANH DUNG",
        metadata: {
          bienSoXe: "51H-32322",
          tienConPhaiThanhToan: 0,
          tienCoThue: 750000,
          tongPhaiTra: 450000,
        },
      }),
    });
    expect(screen.getByText("VỤ VIỆC GARAGE")).toBeInTheDocument();
    expect(screen.getByText("PDV")).toBeInTheDocument();
    expect(screen.getByText("51H-32322")).toBeInTheDocument();
    expect(screen.getByText("Phải trả")).toBeInTheDocument();
  });

  it("renders invoice description in compact body and expands downward in horizontal mode vs side-by-side in vertical mode", () => {
    const baseInvoice = node({
      docType: "INVOICE",
      docNo: "2239",
      partnerName: "Bảo Việt",
      metadata: {
        direction: "OUT",
        description: "Sửa chữa thân vỏ xe",
        preVatAmount: 9000000,
        vatRate: 8,
        vatAmount: 720000,
      },
    });
    const { container, rerender } = renderNode({
      node: baseInvoice,
      direction: TraceabilityLayoutDirection.HORIZONTAL,
      isExpanded: true,
    });
    expect(
      screen.getAllByText("Sửa chữa thân vỏ xe").length,
    ).toBeGreaterThanOrEqual(1);
    const detailsH = screen.getByTestId("v2-trace-node-details");
    expect(detailsH).toHaveAttribute("data-orientation", "side");
    expect(screen.getByText("720.000 đ (8%)")).toBeInTheDocument();
    expect(container.querySelector(".w-\\[640px\\]")).not.toBeNull();
    expect(detailsH.querySelector("[title]")).toBeNull();
    expect(
      container.querySelector('[data-testid="v2-trace-node-body"] [title]'),
    ).toBeNull();
    expect(screen.queryByTestId("v2-trace-node-full-detail-btn")).toBeNull();

    rerender(
      <ReactFlowProvider>
        <V2TraceNode
          {...({
            id: baseInvoice.id,
            type: "traceabilityNode",
            selected: false,
            data: {
              allowEdit: false,
              actions: {},
              node: baseInvoice,
              direction: TraceabilityLayoutDirection.VERTICAL,
              isExpanded: true,
            },
          } as unknown as NodeProps<TraceDocFlowNode>)}
        />
      </ReactFlowProvider>,
    );
    const detailsV = screen.getByTestId("v2-trace-node-details");
    expect(detailsV).toHaveAttribute("data-orientation", "bottom");
    expect(detailsV.querySelector(".col-span-2")).toBeNull();
    expect(container.querySelector(".w-\\[300px\\]")).not.toBeNull();
    expect(container.querySelector(".w-\\[640px\\]")).toBeNull();
  });

  it("renders noDocNo fallback and hides copy button when off-system docNo is empty", () => {
    renderNode({
      node: node({
        id: "manual-1",
        docType: "BANK_TXN",
        docNo: "",
        metadata: { isOffSystem: true, settlementType: "RECEIPT" },
      }),
    });
    expect(screen.getByText("Chưa có số phiếu")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Sao chép" })).toBeNull();
  });

  it("applies distinct elevation shadow and wider accent strip without concentric borders on select", () => {
    const { container: selectedWrap } = renderNode(
      { node: node({ id: "sel-1", isCurrent: false }) },
      true,
    );
    expect(selectedWrap.querySelector('[data-selected="true"]')).not.toBeNull();
    const selectedCard = selectedWrap.querySelector(
      '[data-testid="v2-trace-node-card"]',
    );
    expect(selectedCard?.className).toContain("-translate-y-0.5");
    expect(selectedCard?.className).not.toContain("ring-2");
    expect(selectedWrap.querySelector(".w-\\[5px\\]")).not.toBeNull();

    const { container: currentWrap } = renderNode(
      { node: node({ id: "cur-1", isCurrent: true }) },
      false,
    );
    expect(currentWrap.querySelector('[data-selected="false"]')).not.toBeNull();
    const currentCard = currentWrap.querySelector(
      '[data-testid="v2-trace-node-card"]',
    );
    expect(currentCard?.className).not.toContain("ring-1");
    expect(currentCard?.className).not.toContain("ring-2");
    expect(currentCard?.className).toContain("shadow-[");
    expect(currentWrap.querySelector(".w-\\[3px\\]")).not.toBeNull();
  });
});
