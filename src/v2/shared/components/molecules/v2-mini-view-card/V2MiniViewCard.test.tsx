import * as React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
} from "@testing-library/react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2DrawerFloatingDock } from "@/v2/shared/components/organisms/v2-drawer-floating-dock";
import { V2MiniViewCard } from "./V2MiniViewCard";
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
    expect(screen.getAllByTestId("v2-mini-view-popover-content")).toHaveLength(
      2,
    );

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

    // Bấm mở tab Tài chính
    const finButtons = screen.getAllByRole("button", { name: "Tài chính" });
    fireEvent.click(finButtons[0]);
    expect(onOpenFull).toHaveBeenCalledWith("financials");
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
});
