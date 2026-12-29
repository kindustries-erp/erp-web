import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const search = vi.hoisted(() => vi.fn());
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search },
}));

import "@/v2/core/cashflow-vouchers";
import "../../garageCashflow.locale";
import { GarageCashflowCasePicker } from "./GarageCashflowCasePicker";

const found = {
  id: "c1",
  caseCode: "SC-001",
  licensePlate: "51A-1",
  customerName: "Khách A",
  status: "QUOTED",
  statusName: "Báo giá",
};

describe("GarageCashflowCasePicker", () => {
  it("tìm phiếu DV và trả về phiếu đã chọn", async () => {
    search.mockResolvedValue([found]);
    const onChange = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageCashflowCasePicker value={null} onChange={onChange} />
      </QueryClientProvider>,
    );
    await userEvent.click(
      screen.getByRole("combobox", { name: "Phiếu dịch vụ" }),
    );
    expect(await screen.findByText("Báo giá")).toBeInTheDocument();
    await userEvent.click(await screen.findByText("SC-001"));
    expect(onChange).toHaveBeenCalledWith(found);
    expect(search).toHaveBeenCalled();
  });
});

describe("GarageCashflowCasePicker compact", () => {
  it("không nhãn, không ghi chú; ẩn phiếu DV đã chọn ở dòng khác", async () => {
    search.mockResolvedValue([
      found,
      { ...found, id: "c2", caseCode: "SC-002" },
    ]);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageCashflowCasePicker
          value={null}
          onChange={vi.fn()}
          compact
          excludeIds={["c1"]}
        />
      </QueryClientProvider>,
    );
    expect(screen.queryByText("Phiếu dịch vụ")).toBeNull();
    await userEvent.click(
      screen.getByRole("combobox", { name: "Phiếu dịch vụ" }),
    );
    expect(await screen.findByText("SC-002")).toBeInTheDocument();
    expect(screen.queryByText("SC-001")).toBeNull();
  });
});

describe("GarageCashflowCasePicker công nợ từng phiếu DV", () => {
  it("mỗi option hiện dòng phải thu BH, KH và phải trả", async () => {
    search.mockResolvedValue([
      {
        ...found,
        cost: 3500,
        payableAmount: 3200,
        customerReceivable: 1000,
        insurerReceivable: 4000,
      },
    ]);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <GarageCashflowCasePicker value={null} onChange={vi.fn()} />
      </QueryClientProvider>,
    );
    await userEvent.click(
      screen.getByRole("combobox", { name: "Phiếu dịch vụ" }),
    );
    expect(
      await screen.findByText(/Phải thu BH .*Phải thu KH .*Phải trả/),
    ).toBeInTheDocument();
  });
});
