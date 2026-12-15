import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CasesDashboardGaragePage } from "./CasesDashboardGaragePage";

function renderWithQuery(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  );
}
import { useCasesDashboardGarage } from "../hooks/useCasesDashboardGarage";
import { useViewport } from "@/v2/shared/hooks/useViewport";

vi.mock("../hooks/useCasesDashboardGarage", () => ({
  useCasesDashboardGarage: vi.fn(),
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: vi.fn(),
}));

const kpi = (vehicles: number, cases: number, amount: number) => ({
  totalVehicles: vehicles,
  totalCases: cases,
  totalAmountWithTax: amount,
});

const bucket = {
  totalVehicles: 4,
  totalCases: 6,
  totalAmount: 900,
  stages: {
    quotation: { vehicles: 1, amount: 100, rate: 25 },
    inProgress: { vehicles: 1, amount: 100, rate: 25 },
    completed: { vehicles: 2, amount: 600, rate: 50 },
    cancelled: { vehicles: 0, amount: 0, rate: 0 },
  },
};

const data = {
  kpi: {
    month: kpi(4, 6, 900),
    week: kpi(2, 3, 300),
    day: kpi(1, 1, 100),
    projectedToday: { totalVehicles: 1, totalAmount: 50, classifications: {} },
    projectedMonth: { totalVehicles: 3, totalAmount: 150, classifications: {} },
  },
  funnel: {
    overall: bucket,
    byMonth: {},
    byClassification: {
      SUA_CHUA_CHUNG: bucket,
      KY_GUI_NOI_BO: bucket,
      OJ_NGOAI: bucket,
      KHAC: bucket,
    },
  },
};

function hook(overrides: Record<string, unknown> = {}) {
  const stage = (overrides.selectedStage as string | null) ?? null;
  return {
    kpi: data.kpi,
    funnel: data.funnel,
    isLoading: false,
    hasError: false,
    selectedMonth: "ALL",
    setSelectedMonth: vi.fn(),
    selectedStage: stage,
    drilldown: stage ? { label: stage, stage } : null,
    openDrilldown: vi.fn(),
    openStage: vi.fn(),
    closeStage: vi.fn(),
    vehicles: undefined,
    vehiclesLoading: false,
    page: 1,
    setPage: vi.fn(),
    ...overrides,
  };
}

describe("trang dashboard garage V2", () => {
  beforeEach(() => {
    vi.mocked(useCasesDashboardGarage).mockReturnValue(hook() as never);
    vi.mocked(useViewport).mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
  });

  it("desktop: render bố cục desktop với thẻ tháng và dự thu", () => {
    renderWithQuery(<CasesDashboardGaragePage />);

    expect(screen.getByTestId("cases-dashboard-desktop")).toBeTruthy();
    expect(
      screen.getByTestId("cases-dashboard-desktop").className,
    ).not.toContain("max-w-7xl");
    expect(screen.queryByTestId("cases-dashboard-mobile")).toBeNull();
    expect(screen.getByTestId("kpi-month")).toBeTruthy();
    expect(screen.queryByTestId("projected-today")).toBeNull();
    expect(screen.queryByTestId("projected-month")).toBeNull();
  });

  it("đứng riêng thì dùng khung trang V2 có tiêu đề", () => {
    renderWithQuery(<CasesDashboardGaragePage />);

    expect(screen.getByTestId("v2-page-layout")).toBeTruthy();
    expect(screen.getByText("Dashboard Garage")).toBeTruthy();
  });

  it("nhúng trong tab thì không có khung trang và tiêu đề", () => {
    renderWithQuery(<CasesDashboardGaragePage embedded />);

    expect(screen.queryByTestId("v2-page-layout")).toBeNull();
    expect(screen.queryByText("Dashboard Garage")).toBeNull();
    expect(screen.getByTestId("kpi-month")).toBeTruthy();
  });

  it("mobile: chọn bố cục mobile khi viewport hẹp", () => {
    vi.mocked(useViewport).mockReturnValue({
      width: 390,
      height: 844,
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });
    renderWithQuery(<CasesDashboardGaragePage />);

    expect(screen.getByTestId("cases-dashboard-mobile")).toBeTruthy();
    // Không được co trong khung cuộn, nếu không các khối đè lên nhau.
    expect(screen.getByTestId("cases-dashboard-mobile").className).toContain(
      "shrink-0",
    );
    expect(screen.queryByTestId("cases-dashboard-desktop")).toBeNull();
  });

  it("bấm một giai đoạn của phễu gọi openStage với đúng khóa", () => {
    const h = hook();
    vi.mocked(useCasesDashboardGarage).mockReturnValue(h as never);
    renderWithQuery(<CasesDashboardGaragePage />);

    const row = screen.getByTestId("funnel-row-completed");
    fireEvent.click(row);

    expect(h.openStage).toHaveBeenCalledWith("completed");
  });

  it("khi đã chọn giai đoạn thì hiện danh sách xe (mỗi xe một dòng)", () => {
    vi.mocked(useCasesDashboardGarage).mockReturnValue(
      hook({
        selectedStage: "completed",
        vehicles: {
          items: [
            {
              vehicleKey: "51A12345",
              licensePlate: "51A12345",
              customerName: "Khách A",
              caseCount: 2,
              caseCodes: ["PH-001", "PH-002"],
              amount: 600,
              latestAt: null,
              cases: [],
            },
          ],
          pagination: {
            page: 1,
            pageSize: 20,
            total: 1,
            totalPages: 1,
            next: null,
            previous: null,
          },
        },
      }) as never,
    );
    renderWithQuery(<CasesDashboardGaragePage />);

    expect(screen.getByTestId("cases-dashboard-detail-drawer")).toBeTruthy();
    expect(screen.getByText("PH-001, PH-002")).toBeTruthy();
    expect(screen.getByText("51A12345")).toBeTruthy();
  });

  it("lỗi tải thì hiện thông báo lỗi và không render số liệu", () => {
    vi.mocked(useCasesDashboardGarage).mockReturnValue(
      hook({ hasError: true, kpi: undefined, funnel: undefined }) as never,
    );
    renderWithQuery(<CasesDashboardGaragePage />);

    expect(screen.queryByTestId("kpi-month")).toBeNull();
    expect(screen.getByText(/Không tải được|Could not load/)).toBeTruthy();
  });
});
