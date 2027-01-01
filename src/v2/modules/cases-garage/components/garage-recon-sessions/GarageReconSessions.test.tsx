import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { garageReconWebApi } from "../../api/reconciliationGarageApi";
import { GarageReconSessions } from "./GarageReconSessions";

vi.mock("../../api/reconciliationGarageApi", () => ({
  garageReconWebApi: { list: vi.fn() },
}));
const list = vi.mocked(garageReconWebApi.list);
const setup = () => {
  const onOpen = vi.fn();
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageReconSessions onOpen={onOpen} />
    </QueryClientProvider>,
  );
  return onOpen;
};

describe("GarageReconSessions", () => {
  beforeEach(() => list.mockReset());

  it("liệt kê kỳ và phiếu đang điền dở, bấm Làm tiếp mở đúng phạm vi", async () => {
    const savedAt = "2027-01-01T02:00:00Z";
    list.mockResolvedValue([
      {
        id: "s1",
        dateFrom: "2026-07-01",
        dateTo: "2026-07-31",
        caseIds: [],
        caseCodes: [],
        filled: 5,
        savedAt,
      },
      {
        id: "s2",
        dateFrom: null,
        dateTo: null,
        caseIds: ["c9"],
        caseCodes: ["GR-9"],
        filled: 1,
        savedAt,
      },
    ]);
    const onOpen = setup();
    expect(await screen.findByText("Tháng 07/2026")).toBeInTheDocument();
    expect(screen.getByText(/^5 hàng đã điền/)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("button", { name: "Làm tiếp: Phiếu GR-9" }),
    );
    expect(onOpen).toHaveBeenCalledWith({ caseId: "c9" });
  });

  it("không có phiên nào, và khi lỗi thì thử lại được", async () => {
    list.mockRejectedValueOnce(new Error("x")).mockResolvedValue([]);
    setup();
    fireEvent.click(await screen.findByRole("button", { name: "Thử lại" }));
    expect(
      await screen.findByText("Không có kỳ nào đang điền dở"),
    ).toBeInTheDocument();
  });
});
