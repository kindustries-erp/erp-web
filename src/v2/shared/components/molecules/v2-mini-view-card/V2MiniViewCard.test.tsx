import * as React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
  within,
} from "@testing-library/react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";
import { V2DrawerFloatingDock } from "@/v2/shared/components/organisms/v2-drawer-floating-dock";
import { V2MiniViewCard } from "./V2MiniViewCard";
import { computeMiniViewPopoverBounds } from "./V2MiniViewPopoverWindow.helper";
import type { MiniViewAdapterHook } from "./V2MiniViewCard.type";

describe("V2MiniViewCard", () => {
  const onOpenFull = vi.fn();

  const mockAdapter: MiniViewAdapterHook = (entry) => ({
    loading: false,
    title: entry.title || "PDV-2026-009",
    subtitle: "29A-888.88 · Nguyễn Văn A",
    statusLabel: "Đang sửa chữa",
    summaryFields: [
      { label: "Tổng cộng", value: "4.500.000 đ" },
      { label: "Cố vấn", value: "Trần B" },
    ],
    detailSections: [
      {
        title: "Thông tin chung",
        fields: [
          { label: "SĐT", value: "0901234567" },
          { label: "Ghi chú", value: "Kiểm tra phanh" },
        ],
      },
    ],
    lineItems: [{ id: "1", name: "Thay dầu máy", qty: 1, total: "1.200.000" }],
    tabs: [
      { key: "detail", label: "Chi tiết" },
      { key: "financials", label: "Tài chính" },
    ],
    onOpenFullDrawer: onOpenFull,
  });

  beforeEach(() => {
    useAuthStore.setState({
      effectivePermissions: [{ collection: "*", actions: ["*"] }],
    });
    useV2MiniViewStore.getState().resetMiniViews();
    onOpenFull.mockClear();
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function HostHarness() {
    const entries = useV2MiniViewStore((s) => s.entries);
    const active = Object.values(entries).filter((e) => !e.isMinimized);
    return (
      <div>
        <button type="button">Ngoài vùng thẻ</button>
        {active.map((entry) => (
          <V2MiniViewCard
            key={entry.instanceId}
            entry={entry}
            useAdapter={mockAdapter}
          />
        ))}
        <V2DrawerFloatingDock />
      </div>
    );
  }

  it("supports drag, pin lock badge, single Open Full Drawer + secondary tabs, and multi-popover persistent open", () => {
    act(() => {
      useV2MiniViewStore.getState().openMiniView({
        docType: "garage_case",
        recordId: "case-9",
        title: "PDV-2026-009",
      });
      useV2MiniViewStore.getState().openMiniView({
        docType: "invoice",
        recordId: "inv-2",
        title: "HD-2026-002",
      });
    });

    render(<HostHarness />);

    expect(screen.getByText("PDV-2026-009")).toBeInTheDocument();
    // Không còn tab mặc định "Chi tiết" trùng lặp với "Mở Full Drawer" ở footer
    expect(screen.queryByRole("button", { name: "Chi tiết" })).toBeNull();
    expect(
      screen.getAllByRole("button", { name: "Mở Full Drawer" }),
    ).toHaveLength(2);

    // Pin card 1 -> hiện badge Đã ghim & khóa nút đóng
    const pinButtons = screen.getAllByRole("button", { name: /Ghim thẻ/i });
    fireEvent.click(pinButtons[0]);
    expect(
      screen.getByTestId("v2-mini-view-card-garage_case:case-9"),
    ).toHaveAttribute("data-pinned", "true");
    expect(screen.getByTestId("v2-mini-view-pinned-badge")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Bỏ ghim trước khi đóng thẻ/i }),
    ).toBeDisabled();

    // Click mở Popover trên cả 2 thẻ -> cả 2 cùng mở song song, click ngoài không tắt
    const previewBtns = screen.getAllByRole("button", {
      name: /Xem nhanh chi tiết/i,
    });
    fireEvent.click(previewBtns[0]);
    fireEvent.click(previewBtns[1]);
    const popoverContents = screen.getAllByTestId(
      "v2-mini-view-popover-content",
    );
    expect(popoverContents).toHaveLength(2);
    expect(within(popoverContents[0]).queryByText("PDV-2026-009")).toBeNull();
    expect(
      within(popoverContents[0]).queryByRole("button", {
        name: /Xem nhanh chi tiết/i,
      }),
    ).toBeNull();
    expect(
      within(popoverContents[0]).getByRole("button", {
        name: /Mở Full Drawer/i,
      }),
    ).toBeInTheDocument();

    fireEvent.pointerDown(
      screen.getByRole("button", { name: "Ngoài vùng thẻ" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Ngoài vùng thẻ" }));
    expect(screen.getAllByTestId("v2-mini-view-popover-content")).toHaveLength(
      2,
    );

    // Chỉ tắt Popover khi bấm nút Close (X)
    const closePopoverBtns = screen.getAllByRole("button", {
      name: /Đóng xem nhanh/i,
    });
    fireEvent.click(closePopoverBtns[0]);
    expect(screen.getAllByTestId("v2-mini-view-popover-content")).toHaveLength(
      1,
    );

    // Bấm mở tab Tài chính trên thẻ 1 -> gọi onOpenFull("financials") và tự đóng thẻ 1
    const card1 = screen.getByTestId("v2-mini-view-card-garage_case:case-9");
    fireEvent.click(within(card1).getByRole("button", { name: "Tài chính" }));
    expect(onOpenFull).toHaveBeenCalledWith("financials");
    expect(
      screen.queryByTestId("v2-mini-view-card-garage_case:case-9"),
    ).toBeNull();
  });

  it("supports custom renderStats + extraProps and hides Open Full Drawer when RBAC lacks permission", () => {
    useAuthStore.setState({ effectivePermissions: [] });

    act(() => {
      useV2MiniViewStore.getState().openMiniView({
        docType: "garage_case",
        recordId: "case-custom",
        title: "PDV-CUSTOM",
        extraProps: { kpiTag: "Ưu tiên cao" },
        renderStats: ({ entry }) => (
          <div data-testid="custom-mini-stats">
            KPI: {String(entry.extraProps?.kpiTag)}
          </div>
        ),
      });
    });

    render(<HostHarness />);

    expect(screen.getByTestId("custom-mini-stats")).toHaveTextContent(
      "KPI: Ưu tiên cao",
    );
    expect(screen.queryByRole("button", { name: "Mở Full Drawer" })).toBeNull();
  });

  it("minimizes to floating dock and restores cleanly", () => {
    act(() => {
      useV2MiniViewStore.getState().openMiniView({
        docType: "garage_case",
        recordId: "case-9",
        title: "PDV-2026-009",
      });
    });

    render(<HostHarness />);

    fireEvent.click(screen.getByRole("button", { name: /Thu nhỏ vào dock/i }));
    expect(
      screen.queryByTestId("v2-mini-view-card-garage_case:case-9"),
    ).toBeNull();
    expect(screen.getByTestId("v2-drawer-floating-dock")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Khôi phục ngăn kéo: PDV-2026-009/i }),
    );
    expect(
      screen.getByTestId("v2-mini-view-card-garage_case:case-9"),
    ).toBeInTheDocument();
  });

  it("aligns popover top with card using V2PopoverSide/V2PopoverAlign enums and supports drag + resize", () => {
    const rightBounds = computeMiniViewPopoverBounds(
      { x: 16, y: 72, width: 320, height: 240 },
      {
        side: V2PopoverSide.RIGHT,
        align: V2PopoverAlign.START,
        viewportWidth: 1440,
        viewportHeight: 900,
      },
    );
    expect(rightBounds.x).toBe(344);
    expect(rightBounds.y).toBe(72);

    const flippedLeftBounds = computeMiniViewPopoverBounds(
      { x: 1080, y: 72, width: 320, height: 240 },
      {
        side: V2PopoverSide.RIGHT,
        align: V2PopoverAlign.START,
        viewportWidth: 1440,
        viewportHeight: 900,
      },
    );
    expect(flippedLeftBounds.x).toBe(692);
    expect(flippedLeftBounds.y).toBe(72);

    act(() => {
      useV2MiniViewStore.getState().openMiniView({
        docType: "garage_case",
        recordId: "case-pos",
        title: "PDV-POS",
      });
    });

    render(<HostHarness />);
    const card = screen.getByTestId("v2-mini-view-card-garage_case:case-pos");
    const entry = useV2MiniViewStore.getState().entries["garage_case:case-pos"];
    expect(card.style.transform).toBe(
      `translate3d(${entry.x}px, ${entry.y}px, 0)`,
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Xem nhanh chi tiết/i }),
    );
    const popoverWin = screen.getByTestId("v2-mini-view-popover-window");
    const expected = computeMiniViewPopoverBounds(entry, {
      side: V2PopoverSide.RIGHT,
      align: V2PopoverAlign.START,
    });
    expect(popoverWin.style.transform).toBe(
      `translate3d(${expected.x}px, ${expected.y}px, 0)`,
    );

    // Drag header
    const header = screen.getByTestId("v2-mini-view-popover-header");
    fireEvent.pointerDown(header, { button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(window, { clientX: 140, clientY: 130 });
    fireEvent.pointerUp(window);
    expect(popoverWin.style.transform).not.toBe(
      `translate3d(${expected.x}px, ${expected.y}px, 0)`,
    );

    // Resize bottom-right corner
    const corner = screen.getByTestId("v2-mini-view-popover-resize-corner");
    const initialWidth = Number.parseInt(popoverWin.style.width, 10);
    fireEvent.pointerDown(corner, { button: 0, clientX: 400, clientY: 300 });
    fireEvent.pointerMove(window, { clientX: 460, clientY: 380 });
    fireEvent.pointerUp(window);
    expect(Number.parseInt(popoverWin.style.width, 10)).toBeGreaterThan(
      initialWidth,
    );
    expect(popoverWin.style.height).not.toBe("");
  });

  it("supports hideQuickPopover, openFullLabel, and extraActions for Mini Canvas cards", () => {
    const onMiniCanvas = vi.fn();
    const onOpenFullCanvas = vi.fn();
    act(() => {
      useV2MiniViewStore.getState().openMiniView({
        docType: "traceability_canvas",
        recordId: "case-canvas-1",
        title: "Chứng từ liên kết: PDV-001",
        width: 520,
        height: 380,
      });
    });

    render(
      <V2MiniViewCard
        entry={
          useV2MiniViewStore.getState().entries[
            "traceability_canvas:case-canvas-1"
          ]!
        }
        useAdapter={() => ({
          loading: false,
          summaryFields: [],
          hideQuickPopover: true,
          openFullLabel: "Mở Full Drawer Canvas",
          extraActions: [
            {
              key: "toggle",
              label: "Đổi hướng",
              onClick: onMiniCanvas,
            },
          ],
          renderStats: () => <div data-testid="mini-canvas-slot">Canvas</div>,
          onOpenFullDrawer: onOpenFullCanvas,
        })}
      />,
    );

    expect(screen.getByTestId("mini-canvas-slot")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Xem nhanh chi tiết/i }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Đổi hướng" }));
    expect(onMiniCanvas).toHaveBeenCalledTimes(1);
    fireEvent.click(
      screen.getByRole("button", { name: "Mở Full Drawer Canvas" }),
    );
    expect(onOpenFullCanvas).toHaveBeenCalledWith(undefined);
  });
});
