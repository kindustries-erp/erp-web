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
    await userEvent.click(await screen.findByText("SC-001"));
    expect(onChange).toHaveBeenCalledWith(found);
    expect(search).toHaveBeenCalled();
  });
});
