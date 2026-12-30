import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  V2DrawerLayerProvider,
  consumeNextDrawerFromCanvas,
  resetDrawerStack,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { resetFullscreenStack } from "../../utils/traceabilityFullscreenStack";
import { V2DocumentTraceability } from "./V2DocumentTraceability";
import type {
  TraceabilityGraphData,
  TraceabilityNode,
} from "../../types/traceability.type";
import "../../traceability.locale";

const node = (id: string, depth: number, docNo: string): TraceabilityNode => ({
  id,
  docType: "BANK_TXN",
  docNo,
  title: `Tiêu đề ${docNo}`,
  date: "2026-10-26",
  amount: 500,
  isCurrent: depth === 0,
  depth,
  hasPermission: true,
  restricted: false,
  requiredResource: "",
});

const graph: TraceabilityGraphData = {
  rootId: "root",
  rootType: "INVOICE",
  nodes: [node("root", 0, "HD-1"), node("a", 1, "UNC-A")],
  edges: [
    {
      id: "e1",
      source: "root",
      target: "a",
      relationType: "NET_OFF",
      isTransitive: false,
    },
  ],
  summary: {
    totalAmount: 500,
    totalNetOffAmount: 0,
    matchRatio: 0,
    directCount: 1,
    transitiveCount: 0,
  },
};

const renderEntry = (
  props: Partial<React.ComponentProps<typeof V2DocumentTraceability>> = {},
) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <V2DocumentTraceability rootId="root" graphData={graph} {...props} />
    </QueryClientProvider>,
  );
};

describe("V2DocumentTraceability", () => {
  it("reports the linked count to the parent", () => {
    const onLinkedCountChange = vi.fn();
    renderEntry({ onLinkedCountChange });
    expect(onLinkedCountChange).toHaveBeenCalledWith(1);
  });

  it("switches to the pipeline view", () => {
    renderEntry();
    fireEvent.click(screen.getByText("Quy trình"));
    expect(screen.getByText("UNC-A")).toBeInTheDocument();
  });

  it("unlinks a document only after the user confirms", async () => {
    const onUnlinkNode = vi.fn().mockResolvedValue(undefined);
    renderEntry({ editMode: true, onUnlinkNode });
    fireEvent.click(screen.getByText("Quy trình"));

    fireEvent.click(screen.getByTitle("Gỡ liên kết chứng từ này"));
    expect(onUnlinkNode).not.toHaveBeenCalled();
    expect(
      screen.getByText("Gỡ liên kết chứng từ UNC-A khỏi chứng từ này?"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Gỡ liên kết" }));
    await waitFor(() =>
      expect(onUnlinkNode).toHaveBeenCalledWith(
        expect.objectContaining({ id: "a" }),
      ),
    );
  });

  it("does not offer unlinking outside edit mode", () => {
    renderEntry({ editMode: false, onUnlinkNode: vi.fn() });
    fireEvent.click(screen.getByText("Quy trình"));
    expect(screen.queryByTitle("Gỡ liên kết chứng từ này")).toBeNull();
  });

  it("opens the canvas in a full-viewport 100vw x 100vh dialog and returns inline on exit", () => {
    renderEntry();
    fireEvent.click(screen.getByLabelText("Toàn màn hình"));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog.className).toContain("!w-screen");
    expect(dialog.className).toContain("!h-screen");
    fireEvent.click(screen.getByLabelText("Thoát toàn màn hình"));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByLabelText("Toàn màn hình")).toBeInTheDocument();
  });

  it("stays in fullscreen and marks next drawer as opened from canvas when opening a document detail", () => {
    resetDrawerStack();
    const onOpenDocument = vi.fn();
    renderEntry({ onOpenDocument });
    fireEvent.click(screen.getByLabelText("Toàn màn hình"));
    expect(screen.getByTestId("v2-trace-fullscreen-shell")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Quy trình"));
    fireEvent.click(screen.getByTitle(/Mở.*chứng từ/));

    expect(onOpenDocument).toHaveBeenCalledTimes(1);
    expect(consumeNextDrawerFromCanvas()).toBe(true);
    expect(screen.getByTestId("v2-trace-fullscreen-shell")).toBeInTheDocument();
    resetDrawerStack();
  });

  it("stacks fullscreen Canvas B above a child V2StandardDrawer opened from fullscreen Canvas A", () => {
    resetFullscreenStack();
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const graphB: TraceabilityGraphData = {
      ...graph,
      rootId: "txn-b",
      nodes: [node("txn-b", 0, "PT-002")],
      edges: [],
    };
    render(
      <QueryClientProvider client={client}>
        <V2DocumentTraceability
          rootId="root"
          graphData={graph}
          fullscreenZIndex={65}
        />
        <V2DrawerLayerProvider zIndex={70}>
          <V2DocumentTraceability rootId="txn-b" graphData={graphB} />
        </V2DrawerLayerProvider>
      </QueryClientProvider>,
    );

    const fsButtons = screen.getAllByLabelText("Toàn màn hình");
    fireEvent.click(fsButtons[0]);
    fireEvent.click(fsButtons[1]);

    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    expect(dialogs[0].style.zIndex).toBe("65");
    expect(dialogs[1].style.zIndex).toBe("75");

    // 1st Escape exits only Canvas B (topmost fullscreen z=75)
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog").style.zIndex).toBe("65");

    // 2nd Escape exits Canvas A fullscreen
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryAllByRole("dialog")).toHaveLength(0);
    resetFullscreenStack();
  });

  it("chiều cao sơ đồ theo nơi gọi, bỏ trống thì giữ mặc định", () => {
    const { container, unmount } = renderEntry();
    expect(
      container.querySelector('[class*="min-h-[500px]"]'),
    ).toBeInTheDocument();
    unmount();

    const custom = renderEntry({ heightClassName: "h-80" }).container;
    expect(custom.querySelector(".h-80")).toBeInTheDocument();
    expect(custom.querySelector('[class*="min-h-[500px]"]')).toBeNull();
  });
});
