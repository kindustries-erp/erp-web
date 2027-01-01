import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReconciliationFilterBar } from "./ReconciliationFilterBar";
import type { ReconciliationFilterBarProps } from "./ReconciliationFilterBar.type";

const setup = (over: Partial<ReconciliationFilterBarProps> = {}) => {
  const props: ReconciliationFilterBarProps = {
    columns: [
      { key: "party", header: "Đối tượng", width: 1, format: "text" },
      { key: "amount", header: "Số tiền", width: 1, format: "money" },
    ],
    hiddenKeys: ["amount"],
    filters: { amount: { values: ["1200000"] } },
    shown: 12,
    total: 1340,
    onRemove: vi.fn(),
    onClear: vi.fn(),
    ...over,
  };
  const view = render(<ReconciliationFilterBar {...props} />);
  return { ...props, ...view };
};

describe("ReconciliationFilterBar", () => {
  it("hiện số hàng, điều kiện, cột đang ẩn; bỏ từng cái hoặc bỏ hết", () => {
    const onRemoveQuery = vi.fn();
    const props = setup({
      extras: [
        { id: "q", label: "Tìm", summary: "sơn", onRemove: onRemoveQuery },
      ],
    });
    expect(screen.getByText("12 / 1.340 hàng")).toBeInTheDocument();
    expect(screen.getByText(/Số tiền \(cột đang ẩn\)/)).toBeInTheDocument();
    expect(screen.getByText(/1\.200\.000/)).toBeInTheDocument();
    const remove = screen.getAllByRole("button", { name: /Xóa|Bỏ lọc|Gỡ/ });
    fireEvent.click(remove[0]);
    expect(onRemoveQuery).toHaveBeenCalledTimes(1);
    fireEvent.click(remove[1]);
    expect(props.onRemove).toHaveBeenCalledWith("amount");
    fireEvent.click(screen.getByRole("button", { name: "Bỏ hết lọc" }));
    expect(props.onClear).toHaveBeenCalledTimes(1);
  });

  it("không lọc thì không hiện", () => {
    expect(setup({ filters: {} }).container).toBeEmptyDOMElement();
  });
});
