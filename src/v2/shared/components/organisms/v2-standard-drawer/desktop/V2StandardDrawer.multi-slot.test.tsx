import { useState } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  act,
} from "@testing-library/react";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2DrawerHostTabProvider } from "@/v2/shared/context/V2DrawerHostTabContext";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";
import { V2DrawerFloatingDock } from "@/v2/shared/components/organisms/v2-drawer-floating-dock";
import { V2StandardDrawer } from "../V2StandardDrawer";
import { resetDrawerStack } from "../utils/v2DrawerStack";

interface SlotTarget {
  id: string;
  label: string;
}

function MultiSlotSamePageHarness() {
  const [page, setPage] = useState<"orders" | "other">("orders");
  const { setDrawer, renderSlots } = useV2DockedDrawerSlots<SlotTarget>(
    (target) => `order:${target.id}`,
  );
  const entries = useV2DrawerDockStore((s) => s.entries);
  const keepOrdersAlive =
    page === "orders" ||
    Object.values(entries).some((e) => e.hostInstanceId === "orders-tab");

  return (
    <div>
      <button type="button" onClick={() => setPage("other")}>
        Sang trang khác
      </button>
      {page === "orders" && (
        <div>
          <button
            type="button"
            onClick={() => setDrawer({ id: "A", label: "Đơn A" })}
          >
            Mở Đơn A
          </button>
          <button
            type="button"
            onClick={() => setDrawer({ id: "B", label: "Đơn B" })}
          >
            Mở Đơn B
          </button>
        </div>
      )}
      {keepOrdersAlive && (
        <div className={page === "orders" ? "block" : "hidden"}>
          <V2DrawerHostTabProvider
            instanceId="orders-tab"
            pageKey="orders"
            isActive={page === "orders"}
          >
            {renderSlots((target, slot) => (
              <V2StandardDrawer
                id={`order-${target.id}`}
                open
                enablePin
                enableMinimize
                onClose={slot.close}
                title={target.label}
              >
                <input aria-label={`Ghi chú ${target.label}`} defaultValue="" />
              </V2StandardDrawer>
            ))}
          </V2DrawerHostTabProvider>
        </div>
      )}
      <V2DrawerFloatingDock />
    </div>
  );
}

function FrozenUrlChild() {
  const params = useV2SearchParams();
  const openId = params.get("open");

  return (
    <>
      <div data-testid="frozen-open-id">{openId ?? "none"}</div>
      {openId && (
        <V2StandardDrawer
          id={`url-${openId}`}
          open
          onClose={() => {}}
          title={`Phiếu URL ${openId}`}
        >
          <input aria-label="Ghi chú URL" defaultValue="" />
        </V2StandardDrawer>
      )}
    </>
  );
}

function FrozenUrlHarness() {
  const [active, setActive] = useState(true);

  return (
    <V2DrawerHostTabProvider
      instanceId="url-tab"
      pageKey="url-page"
      isActive={active}
    >
      <button type="button" onClick={() => setActive(false)}>
        Ẩn tab
      </button>
      <FrozenUrlChild />
    </V2DrawerHostTabProvider>
  );
}

describe("V2StandardDrawer - Phase 5 Multi-drawer, bringToFront & Frozen URL", () => {
  beforeEach(() => {
    useV2DrawerDockStore.getState().resetDock();
    resetDrawerStack();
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
    window.history.replaceState(null, "", "/");
  });

  it("preserves both Drawer A and Drawer B state when minimized on same page and across page switch", () => {
    render(<MultiSlotSamePageHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Mở Đơn A" }));
    fireEvent.change(screen.getByLabelText("Ghi chú Đơn A"), {
      target: { value: "Nháp A" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Thu nhỏ vào góc dưới phải" }),
    );

    fireEvent.click(screen.getByRole("button", { name: "Mở Đơn B" }));
    fireEvent.change(screen.getByLabelText("Ghi chú Đơn B"), {
      target: { value: "Nháp B" },
    });
    const minButtons = screen.getAllByRole("button", {
      name: "Thu nhỏ vào góc dưới phải",
    });
    fireEvent.click(minButtons[minButtons.length - 1]);

    // Đổi trang khác trong khi cả A và B đang thu nhỏ
    fireEvent.click(screen.getByRole("button", { name: "Sang trang khác" }));

    // Khôi phục lại lần lượt cả A và B
    fireEvent.click(
      screen.getByRole("button", { name: /Khôi phục ngăn kéo: Đơn A/i }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Khôi phục ngăn kéo: Đơn B/i }),
    );

    expect(
      (screen.getByLabelText("Ghi chú Đơn A") as HTMLInputElement).value,
    ).toBe("Nháp A");
    expect(
      (screen.getByLabelText("Ghi chú Đơn B") as HTMLInputElement).value,
    ).toBe("Nháp B");
  });

  it("stacks multiple open full drawers without rendering pin buttons", () => {
    render(
      <div>
        <V2StandardDrawer
          id="pin-1"
          open
          enablePin
          onClose={vi.fn()}
          title="Ghim 1"
        >
          <div data-testid="pin-body-1">Nội dung 1</div>
        </V2StandardDrawer>
        <V2StandardDrawer
          id="pin-2"
          open
          enablePin
          onClose={vi.fn()}
          title="Ghim 2"
        >
          <div data-testid="pin-body-2">Nội dung 2</div>
        </V2StandardDrawer>
      </div>,
    );

    expect(
      screen.queryAllByRole("button", {
        name: "Ghim ngăn kéo (vừa xem vừa thao tác trang)",
      }),
    ).toHaveLength(0);

    const panel1 = screen
      .getByTestId("pin-body-1")
      .closest("[data-v2-standard-drawer]") as HTMLElement;
    const panel2 = screen
      .getByTestId("pin-body-2")
      .closest("[data-v2-standard-drawer]") as HTMLElement;

    expect(Number(panel2.style.zIndex)).toBeGreaterThan(
      Number(panel1.style.zIndex),
    );
  });

  it("freezes useV2SearchParams when host tab is inactive so URL-driven drawers keep their state", () => {
    window.history.replaceState(null, "", "/debts?open=doc-99");
    render(
      <V2DrawerHostTabProvider instanceId="outer" isActive>
        <FrozenUrlHarness />
      </V2DrawerHostTabProvider>,
    );

    expect(screen.getByTestId("frozen-open-id")).toHaveTextContent("doc-99");
    fireEvent.change(screen.getByLabelText("Ghi chú URL"), {
      target: { value: "Giữ lại khi chuyển tab" },
    });

    // Chuyển tab sang trạng thái ẩn và đổi URL sang route khác
    fireEvent.click(screen.getByRole("button", { name: "Ẩn tab" }));
    act(() => {
      window.history.pushState(null, "", "/other");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(screen.getByTestId("frozen-open-id")).toHaveTextContent("doc-99");
    expect(
      (screen.getByLabelText("Ghi chú URL") as HTMLInputElement).value,
    ).toBe("Giữ lại khi chuyển tab");
  });
});
