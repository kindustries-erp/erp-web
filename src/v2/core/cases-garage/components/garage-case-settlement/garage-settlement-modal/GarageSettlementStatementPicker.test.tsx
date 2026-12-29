import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GarageSettlementStatementPicker } from "..";
import { settlementStatement } from "../mocks/garageCaseSettlement.fixture";

const page = (items: ReturnType<typeof settlementStatement>[]) => ({
  items,
  pagination: { page: 1, pageSize: 10, total: items.length, totalPages: 1 },
});
const setup = (
  patch: Partial<ComponentProps<typeof GarageSettlementStatementPicker>> = {},
) => {
  const on = { onSelect: vi.fn(), onQueryChange: vi.fn() };
  render(
    <GarageSettlementStatementPicker
      data={page([
        settlementStatement(),
        settlementStatement({
          id: "b-715",
          voucherCode: "BNK-0715",
          amount: 9_000_000,
          remainingAmount: 4_000_000,
          isMatch: false,
        }),
        settlementStatement({
          id: "b-9",
          voucherCode: "BNK-0009",
          isMatch: false,
          selectable: false,
        }),
      ])}
      query={{ search: "", page: 1, pageSize: 10 }}
      loading={false}
      failed={false}
      selected={null}
      {...on}
      {...patch}
    />,
  );
  return on;
};

describe("GarageSettlementStatementPicker", () => {
  it("đánh dấu dòng gợi ý, số còn lại; dòng không đủ tiền bị khóa", () => {
    const { onSelect } = setup();
    const radios = screen.getAllByRole("radio");
    expect(screen.getAllByText("Gợi ý")).toHaveLength(1);
    expect(screen.getByText(/còn 4\.000\.000/)).toBeInTheDocument();
    expect(screen.getByText(/không đủ tiền/)).toBeInTheDocument();
    expect(radios[2]).toBeDisabled();
    fireEvent.click(radios[1]);
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "b-715" }),
    );
  });

  it("đang tải, trống, lỗi", () => {
    setup({ data: undefined, loading: true });
    expect(screen.getByText("Đang tải sao kê")).toBeInTheDocument();
    setup({ data: page([]) });
    expect(screen.getByText(/Không có dòng sao kê/)).toBeInTheDocument();
    setup({ data: undefined, failed: true });
    expect(screen.getByRole("alert")).toHaveTextContent("Không tải được");
  });
});
