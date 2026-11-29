import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { GarageCaseListItem } from "../../../cases";
import { CATEGORIES, caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseClassificationCell } from "./GarageCaseClassificationCell";

const setup = (item: GarageCaseListItem, canUpdate = true) => {
  const onChange = vi.fn();
  render(
    <GarageCaseClassificationCell
      item={item}
      categories={CATEGORIES}
      locale="vi"
      canUpdate={canUpdate}
      onChange={onChange}
      onOpenDetail={vi.fn()}
    />,
  );
  return { onChange, user: userEvent.setup() };
};

const open = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole("button", { name: /Sửa chữa chung/ }));

describe("GarageCaseClassificationCell", () => {
  it("chọn danh mục khác chỉ gửi categoryId", async () => {
    const item = caseItem();
    const { onChange, user } = setup(item);
    await open(user);
    await user.click(await screen.findByText("Xe ngoài"));
    expect(onChange).toHaveBeenCalledWith(item, { categoryId: "c2" });
  });

  it("bỏ phân loại gửi null cho cả hai field", async () => {
    const item = caseItem();
    const { onChange, user } = setup(item);
    await open(user);
    await user.click(await screen.findByText("Bỏ phân loại"));
    expect(onChange).toHaveBeenCalledWith(item, {
      categoryId: null,
      classification: null,
    });
  });

  it("chọn lại mục hiện tại thì không gửi", async () => {
    const { onChange, user } = setup(caseItem());
    await open(user);
    const same = await screen.findAllByText("Sửa chữa chung");
    await user.click(same[same.length - 1]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ["thiếu quyền", caseItem(), false],
    ["xe tài khoản OJ", caseItem({ accountKey: "OJ" }), true],
  ])("khóa khi %s", (_name, item, canUpdate) => {
    setup(item, canUpdate);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("ghi chú phân loại KGara và trạng thái hóa đơn của xe ngoài", () => {
    setup(
      caseItem({
        categoryId: "c2",
        ojHasInvoice: true,
        customerSourceName: "Khách lẻ",
        customerSourceCode: "KL",
      }),
    );
    const button = screen.getByRole("button");
    expect(button).toHaveTextContent("Xe ngoài · Có hóa đơn");
    expect(button.title).toContain("Phân loại từ KGara: Khách lẻ · KL");
  });
});
