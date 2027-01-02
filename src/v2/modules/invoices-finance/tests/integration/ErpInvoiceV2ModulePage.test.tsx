import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { InvoiceShapePage } from "@/v2/modules/invoices-finance";

const permission = vi.hoisted(() => ({ allowed: true }));

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2PermissionChecker: () => () => true,
  useV2HasPermission: () => permission.allowed,
}));

vi.mock("react-chartjs-2", () => {
  const stub = (name: string) => () => <div data-testid={name} />;
  return {
    Chart: stub("chart"),
    Bar: stub("bar"),
    Line: stub("line"),
    Doughnut: stub("donut"),
  };
});

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <div style={{ height: 800 }}>
        <InvoiceShapePage />
      </div>
    </QueryClientProvider>,
  );

describe("InvoiceShape page (parity smoke test)", () => {
  beforeEach(() => {
    permission.allowed = true;
    window.history.replaceState(null, "", "/v2/invoices");
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1280,
      height: 900,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("opens on the dashboard with KPIs and charts", async () => {
    renderPage();
    expect(
      screen.getByRole("heading", { name: "Hóa đơn" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Bán ra (trước thuế)")).toBeInTheDocument();
    expect(screen.getAllByTestId("chart")).toHaveLength(2);
  });

  it("bấm một khách hàng mở danh sách bán ra lọc theo MST trong kỳ", async () => {
    window.history.replaceState(null, "", "/v2/invoices?period=2026-11");
    renderPage();
    fireEvent.click(await screen.findByRole("button", { name: /Khách A/ }));
    const params = new URLSearchParams(window.location.search);
    expect(params.get("tab")).toBe("out");
    expect(params.get("out.cf")).toBe("taxCode:0100");
    expect(params.get("out.dr")).toBe("periodDate:2026-11-01,2026-11-30");
  });

  it("loads a list tab on demand, shows rows and the tax filter group in the view popover", async () => {
    renderPage();
    fireEvent.click(screen.getByText("Hóa đơn mua vào"));
    expect(await screen.findByText("1001")).toBeInTheDocument();
    // Tổng quan ẩn sẵn cột Ký hiệu HĐ
    expect(screen.queryByText("C26TGA")).toBeNull();
    expect(screen.getAllByText("Chi nhánh Hà Nội").length).toBeGreaterThan(0);
    expect(screen.queryByRole("option", { name: /Thay thế/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Chế độ xem" }));
    expect(
      screen.getByRole("option", { name: /Thay thế/ }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("textbox", { name: /Tìm số hóa đơn/ }),
    ).toBeNull();
    expect(window.location.search).toContain("tab=in");
  });

  it("opens the detail drawer with its info and partner tab", async () => {
    renderPage();
    fireEvent.click(screen.getByText("Hóa đơn mua vào"));
    fireEvent.click(await screen.findByText("1001"));
    expect(
      await screen.findByText("Hóa đơn mua vào: 1001"),
    ).toBeInTheDocument();
    expect(window.location.search).toContain("overlay=");
    expect(screen.getByText("Thông tin chung")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hạch toán" })).toBeNull();
    expect(
      screen.getByRole("tab", { name: "Chi tiết theo Nhà cung cấp" }),
    ).toBeInTheDocument();
  });

  it("ignores non-detail overlay keys in the URL and still opens the detail drawer", async () => {
    window.history.replaceState(
      null,
      "",
      "/v2/invoices?tab=in&overlay=invoice%3AIN-1,posting",
    );
    renderPage();
    expect(
      await screen.findByText("Hóa đơn mua vào: 1001"),
    ).toBeInTheDocument();
  });

  it("restores an open drawer from the URL", async () => {
    window.history.replaceState(
      null,
      "",
      "/v2/invoices?tab=in&overlay=invoice%3AIN-3",
    );
    renderPage();
    expect(
      await screen.findByText("Hóa đơn mua vào: 1003"),
    ).toBeInTheDocument();
  });

  it("renders V2ForbiddenState (403) when user lacks INVOICES:READ permission", () => {
    permission.allowed = false;
    renderPage();
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Hóa đơn" })).toBeNull();
  });
});
