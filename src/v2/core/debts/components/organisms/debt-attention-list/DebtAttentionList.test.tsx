import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { debtSummaryFixture } from "../../../test/debts.fixtures";
import { DebtAttentionList } from "./DebtAttentionList";

const setup = (
  props: Partial<React.ComponentProps<typeof DebtAttentionList>> = {},
) => {
  const on = { onOpenHorizon: vi.fn(), onOpenExcess: vi.fn() };
  render(
    <DebtAttentionList
      summary={debtSummaryFixture}
      overdueReceivable={4_000_000}
      {...on}
      {...props}
    />,
  );
  return on;
};

describe("DebtAttentionList", () => {
  it("nợ trên 90 ngày đứng đầu; bấm dòng nào mở danh sách đó", () => {
    const on = setup();
    const rows = screen.getAllByRole("button");
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent("Phải thu quá hạn trên 90 ngày");
    expect(rows[0]).toHaveTextContent("4.000.000 đ");
    fireEvent.click(rows[0]);
    expect(on.onOpenHorizon).toHaveBeenCalledWith("criticalOverdue90Plus");

    const excess = screen.getByTestId("debt-excess-supplier-excess");
    expect(excess).toHaveTextContent("7.000.000 đ3 phiếu");
    fireEvent.click(excess);
    expect(on.onOpenExcess).toHaveBeenCalledWith("supplier-excess");
  });

  it("dòng bằng 0 không bấm được", () => {
    setup({ overdueReceivable: 0 });
    expect(screen.getByTestId("debt-excess-over-paid")).toBeDisabled();
    expect(screen.getByTestId("debt-attention-overdue90")).toBeDisabled();
  });

  it("API cũ chưa trả số thu, chi vượt thì ẩn các dòng đó", () => {
    setup({
      summary: {
        ...debtSummaryFixture,
        overCollected: undefined,
        overPaid: undefined,
        supplierExcess: undefined,
      },
    });
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });

  it("đang tải thì chưa hiện dòng nào", () => {
    setup({ loading: true });
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
