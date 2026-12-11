import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { GarageCaseListItem } from "../../../cases";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseExclusionCell } from "./GarageCaseExclusionCell";

const setup = (item: GarageCaseListItem, canUpdate = true) => {
  const onChange = vi.fn();
  render(
    <GarageCaseExclusionCell
      item={item}
      canUpdate={canUpdate}
      onChange={onChange}
    />,
  );
  return { onChange, user: userEvent.setup() };
};

const openMenu = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: "Quy tắc loại trừ" }));

describe("GarageCaseExclusionCell", () => {
  it("bật một cờ chỉ gửi cờ đó", async () => {
    const item = caseItem();
    const { onChange, user } = setup(item);
    await openMenu(user);
    await user.click(await screen.findByText("Không tính vào báo cáo"));
    expect(onChange).toHaveBeenCalledWith(item, { excludeFromReports: true });
  });

  it("phiếu OJ không đổi được cờ công nợ", async () => {
    const { onChange, user } = setup(
      caseItem({ ojHasInvoice: false, excludeFromDebt: true }),
    );
    await openMenu(user);
    await user.click(await screen.findByText("Không theo dõi công nợ"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("thiếu quyền thì khóa và vẫn hiện cờ đang bật", () => {
    setup(caseItem({ excludeFromDebt: true }), false);
    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent("Công nợ");
  });
});
