import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CasesDashboardDetailDrawer } from "./CasesDashboardDetailDrawer";

function renderWithQuery(ui: React.ReactElement) {
  return render(
    <QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>,
  );
}

describe("CasesDashboardDetailDrawer", () => {
  const items = [
    {
      vehicleKey: "51A12345",
      licensePlate: "51A12345",
      customerName: "Nguyễn Văn A",
      caseCount: 2,
      caseCodes: ["PH-001", "PH-002"],
      amount: 1500000,
      latestAt: null,
      cases: [
        {
          id: "case-1",
          caseCode: "PH-001",
          licensePlate: "51A12345",
          vehicleKey: "51A12345",
          customerName: "Nguyễn Văn A",
          status: "COMPLETED" as const,
          stage: "completed" as const,
          classification: "SUA_CHUA_CHUNG" as const,
          receivedAt: null,
          completedAt: null,
          amount: 1500000,
        },
      ],
    },
  ];

  it("hiển thị bảng xe và gọi onCaseOpen khi bấm vào số phiếu", () => {
    const onCaseOpen = vi.fn();
    renderWithQuery(
      <CasesDashboardDetailDrawer
        open
        drilldown={{
          label: "Xe Tháng này",
          date_from: "2026-12-01",
          date_to: "2026-12-31",
        }}
        items={items}
        loading={false}
        onClose={vi.fn()}
        onFilterChange={vi.fn()}
        onPageChange={vi.fn()}
        onCaseOpen={onCaseOpen}
      />,
    );

    expect(screen.getByTestId("cases-dashboard-detail-drawer")).toBeTruthy();
    expect(screen.getByText("51A12345")).toBeTruthy();
    fireEvent.click(screen.getByText("PH-001, PH-002"));
    expect(onCaseOpen).toHaveBeenCalledWith("case-1");
  });

  it("chế độ isFunnel chuyển tab lọc theo giai đoạn phễu", () => {
    const onFilterChange = vi.fn();
    renderWithQuery(
      <CasesDashboardDetailDrawer
        open
        drilldown={{
          label: "SUA_CHUA_CHUNG",
          classification: "SUA_CHUA_CHUNG",
          isFunnel: true,
        }}
        items={items}
        loading={false}
        onClose={vi.fn()}
        onFilterChange={onFilterChange}
        onPageChange={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByText("Báo giá"));
    expect(onFilterChange).toHaveBeenCalledWith({ stage: "quotation" });
  });
});
