import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GarageDebtInvoicePickList } from "..";
import { debtInvoiceCandidate } from "../mocks/garageCaseDebtInvoices.fixture";

const invoice = debtInvoiceCandidate();
const data = {
  items: [invoice],
  pagination: { page: 1, pageSize: 20, total: 1, totalPages: 1 },
};
const setup = (
  patch: Partial<ComponentProps<typeof GarageDebtInvoicePickList>> = {},
) => {
  const on = { onChange: vi.fn(), onQueryChange: vi.fn() };
  render(
    <GarageDebtInvoicePickList
      draft={{}}
      missingAmount={4_000_000}
      data={data}
      query={{ search: "", page: 1, pageSize: 20 }}
      loading={false}
      failed={false}
      disabled={false}
      {...on}
      {...patch}
    />,
  );
  return on;
};

describe("GarageDebtInvoicePickList", () => {
  it("chọn thì điền sẵn số tiền; khớp số còn thiếu thì có nhãn", () => {
    const { onChange } = setup();
    expect(screen.queryByText("Khớp tiền")).toBeNull();
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledWith({
      "i-103": { invoice, amount: 2_500_000 },
    });
    setup({ missingAmount: 2_500_000 });
    expect(screen.getByText("Khớp tiền")).toBeInTheDocument();
  });

  it("hóa đơn đang chọn không nằm trong trang này vẫn hiện để bỏ được", () => {
    const { onChange } = setup({
      data: { ...data, items: [] },
      draft: { "i-103": { invoice, amount: 2_500_000 } },
    });
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledWith({});
  });

  it("đang tải, không có hóa đơn, tải lỗi", () => {
    setup({ data: undefined, loading: true });
    expect(screen.getByText("Đang tải hóa đơn")).toBeInTheDocument();
    setup({ data: { ...data, items: [] } });
    expect(
      screen.getByText("Không có hóa đơn nào còn cấn được"),
    ).toBeInTheDocument();
    setup({ data: undefined, failed: true });
    expect(screen.getByRole("alert")).toHaveTextContent("Không tải được");
  });
});
