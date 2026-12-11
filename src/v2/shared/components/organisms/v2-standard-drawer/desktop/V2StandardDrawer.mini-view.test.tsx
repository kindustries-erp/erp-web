import { useState } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2MiniViewRegistryProvider } from "@/v2/shared/context/V2MiniViewRegistryContext";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2MiniViewHost } from "@/v2/app/mini-views/V2MiniViewHost";
import { V2DrawerFloatingDock } from "@/v2/shared/components/organisms/v2-drawer-floating-dock";
import { V2StandardDrawer } from "../V2StandardDrawer";
import { resetDrawerStack } from "../utils/v2DrawerStack";

describe("V2StandardDrawer - Switch to Mini View flow", () => {
  const onOpenFull = vi.fn();

  beforeEach(() => {
    useAuthStore.setState({
      effectivePermissions: [{ collection: "*", actions: ["*"] }],
    });
    useV2MiniViewStore.getState().resetMiniViews();
    resetDrawerStack();
    onOpenFull.mockClear();
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1440,
      height: 900,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  function Harness({ mode = "view" }: { mode?: "view" | "edit" }) {
    const [open, setOpen] = useState(true);
    return (
      <V2MiniViewRegistryProvider
        registry={{
          garage_case: () => ({
            loading: false,
            title: "PDV-999",
            subtitle: "51H-999.99 · Lê Văn C",
            statusLabel: "Mới tiếp nhận",
            summaryFields: [{ label: "Tổng cộng", value: "2.000.000 đ" }],
            detailSections: [
              {
                title: "Thông tin",
                fields: [{ label: "Biển số", value: "51H-999.99" }],
              },
            ],
            tabs: [
              { key: "detail", label: "Chi tiết" },
              { key: "financials", label: "Tài chính" },
            ],
            onOpenFullDrawer: onOpenFull,
          }),
        }}
      >
        {open && (
          <V2StandardDrawer
            id="case-drawer"
            open={open}
            mode={mode}
            onClose={() => setOpen(false)}
            title="Phiếu dịch vụ #PDV-999"
            miniView={{
              docType: "garage_case",
              recordId: "case-999",
              title: "PDV-999",
            }}
          >
            <div>Full drawer content</div>
          </V2StandardDrawer>
        )}
        <V2MiniViewHost />
        <V2DrawerFloatingDock />
      </V2MiniViewRegistryProvider>
    );
  }

  it("hides old full-drawer Pin control by default while keeping both Minimize and Mini View buttons", () => {
    render(<Harness mode="view" />);

    expect(screen.queryByRole("button", { name: /Ghim ngăn kéo/i })).toBeNull();
    expect(
      screen.getByRole("button", { name: /Thu nhỏ vào góc dưới phải/i }),
    ).toBeInTheDocument();

    // Bấm nút Thu sang Mini View -> đóng full drawer, mở Mini View (mặc định chưa ghim)
    fireEvent.click(
      screen.getByRole("button", { name: /Thu sang Mini View/i }),
    );
    expect(screen.queryByText("Full drawer content")).toBeNull();

    const card = screen.getByTestId("v2-mini-view-card-garage_case:case-999");
    expect(card).toHaveAttribute("data-pinned", "false");
    expect(screen.getByText("2.000.000 đ")).toBeInTheDocument();

    // Bấm tab Tài chính trên Mini Card -> gọi onOpenFull("financials") và tự đóng Mini Card
    fireEvent.click(screen.getByRole("button", { name: "Tài chính" }));
    expect(onOpenFull).toHaveBeenCalledWith("financials");
    expect(
      screen.queryByTestId("v2-mini-view-card-garage_case:case-999"),
    ).toBeNull();
  });

  it("hides Mini View button when drawer is in edit mode", () => {
    render(<Harness mode="edit" />);
    expect(
      screen.queryByRole("button", { name: /Thu sang Mini View/i }),
    ).toBeNull();
  });
});
