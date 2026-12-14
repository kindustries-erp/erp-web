import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { InvoiceNetoffList } from "./InvoiceNetoffList";

const item = {
  id: "a1",
  sourceType: "BANK" as const,
  code: "BNK-0001",
  transDate: "2026-12-01",
  description: "TT",
  amount: 1500000,
  origin: "NATIVE",
  canReverse: true,
};

describe("InvoiceNetoffList", () => {
  it("bỏ cấn phải qua xác nhận", () => {
    const onReverse = vi.fn();
    render(<InvoiceNetoffList items={[item]} onReverse={onReverse} />);
    fireEvent.click(screen.getByRole("button", { name: /BNK-0001/ }));
    expect(onReverse).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole("button", { name: /Bỏ cấn|Undo/ });
    fireEvent.click(buttons[buttons.length - 1]);
    expect(onReverse).toHaveBeenCalledWith("a1");
  });

  it("không có quyền đảo thì không có nút", () => {
    render(
      <InvoiceNetoffList
        items={[{ ...item, canReverse: false }]}
        onReverse={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: /BNK-0001/ })).toBeNull();
  });
});
