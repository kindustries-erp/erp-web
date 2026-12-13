import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { NetoffAllocationList } from "./NetoffAllocationList";

const item = {
  id: "a1",
  targetId: "i1",
  code: "HD-1",
  issueDate: null,
  partnerName: null,
  totalAmount: 500,
  invoiceRemaining: 300,
  amount: 200,
  origin: "NATIVE",
};

const renderList = (canUpdate = true) => {
  const onReverse = vi.fn();
  const onChangeAmount = vi.fn().mockResolvedValue(true);
  render(
    <NetoffAllocationList
      items={[item]}
      canUpdate={canUpdate}
      onReverse={onReverse}
      onChangeAmount={onChangeAmount}
    />,
  );
  return { onReverse, onChangeAmount };
};

describe("NetoffAllocationList", () => {
  it("gỡ phải xác nhận", async () => {
    const { onReverse } = renderList();
    await userEvent.click(
      screen.getByRole("button", { name: /(Gỡ|Remove) HD-1/ }),
    );
    expect(onReverse).not.toHaveBeenCalled();
    await userEvent.click(
      screen.getByRole("button", { name: /^(Gỡ cấn trừ|Remove net-off)$/ }),
    );
    expect(onReverse).toHaveBeenCalledWith("a1");
  });

  it("sửa số gửi số mới", async () => {
    const { onChangeAmount } = renderList();
    await userEvent.click(
      screen.getByRole("button", { name: /(Sửa số|Edit amount) HD-1/ }),
    );
    const input = screen.getByRole("textbox");
    await userEvent.clear(input);
    await userEvent.type(input, "150");
    await userEvent.click(screen.getByRole("button", { name: /^(Lưu|Save)$/ }));
    expect(onChangeAmount).toHaveBeenCalledWith(item, 150);
  });

  it("chỉ xem khi không có quyền", () => {
    renderList(false);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
