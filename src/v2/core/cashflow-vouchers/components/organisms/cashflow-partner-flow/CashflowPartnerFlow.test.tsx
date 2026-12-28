import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "../../../cashflow-vouchers.locale";
import { CashflowPartnerFlow } from "./CashflowPartnerFlow";
import { cashflowPartnerFlowFixture as data } from "./cashflowPartnerFlow.fixture";

const setup = (props: object = {}) => {
  const on = {
    onRetry: vi.fn(),
    onPeriodChange: vi.fn(),
    onQueryChange: vi.fn(),
    onOpenPartner: vi.fn(),
  };
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowPartnerFlow
        data={data}
        isLoading={false}
        isError={false}
        period="2026-12"
        range={{
          from: "2026-12-01",
          to: "2026-12-26",
          compareFrom: "2026-11-01",
          compareTo: "2026-11-26",
        }}
        query={{ search: "", flow: "ALL", sort: "size", page: 1, pageSize: 20 }}
        {...on}
        {...props}
      />
    </QueryClientProvider>,
  );
  return on;
};

describe("CashflowPartnerFlow", () => {
  it("mỗi dòng ghi rõ tình trạng gắn danh mục và chênh lệch có dấu", () => {
    setup();
    expect(screen.getByText("Công ty Ví dụ A")).toBeInTheDocument();
    expect(screen.getByText("Đã gắn danh mục")).toBeInTheDocument();
    expect(screen.getByText("Không có tên đối tượng")).toBeInTheDocument();
    expect(screen.getByText(/^−518\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText("48")).toBeInTheDocument();
  });

  it("bấm dòng mở đối tượng", async () => {
    const on = setup();
    await userEvent.click(screen.getByText("NCC F"));
    expect(on.onOpenPartner).toHaveBeenCalledWith(data.items[1]);
  });

  it("tìm và lọc nhanh báo ra ngoài", async () => {
    const on = setup();
    await userEvent.type(screen.getByRole("textbox"), "ncc");
    await waitFor(() =>
      expect(on.onQueryChange).toHaveBeenCalledWith({ search: "ncc" }),
    );
    await userEvent.click(screen.getByRole("tab", { name: "Chưa gắn" }));
    expect(on.onQueryChange).toHaveBeenCalledWith({ flow: "UNLINKED" });
  });

  it("lỗi thì cho thử lại", async () => {
    const on = setup({ data: undefined, isError: true });
    await userEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(on.onRetry).toHaveBeenCalled();
  });
});
