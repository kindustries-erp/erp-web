import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SheetGridCellView } from "../../../domain/types/sheetGrid.types";
import { SheetGridCellContent } from "./SheetGridCellContent";

const setup = (cell: SheetGridCellView, text = "") => {
  const calls = {
    onOpenLink: vi.fn(),
    onRemove: vi.fn(),
    onAccept: vi.fn(),
    onAdd: vi.fn(),
  };
  const view = render(
    <SheetGridCellContent
      column={{ key: "a", header: "A", width: 100, format: "text" }}
      text={text}
      value={text}
      cell={cell}
      {...calls}
    />,
  );
  return { ...calls, ...view };
};
const suggestion = {
  text: "HD1 · chắc",
  strong: true,
  acceptLabel: "Nhận HD1",
};

describe("SheetGridCellContent", () => {
  it("ô trống có gợi ý: hiện chữ và nút nhận", () => {
    const { onAccept } = setup({ editable: true, suggestion });
    expect(screen.getByText("HD1 · chắc")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Nhận HD1" }));
    expect(onAccept).toHaveBeenCalledTimes(1);
  });

  it("ô đã có nội dung thì không hiện gợi ý", () => {
    setup({ editable: true, suggestion }, "HD2");
    expect(screen.queryByRole("button", { name: "Nhận HD1" })).toBeNull();
    expect(screen.getByText("HD2")).toBeInTheDocument();
  });

  it("ô khóa: hiện mã chứng từ đang giữ, bấm để mở", () => {
    const { onOpenLink } = setup({ link: true, lockedBy: "GR-1" }, "HD1");
    fireEvent.click(screen.getByRole("button", { name: "HD1 · GR-1" }));
    expect(onOpenLink).toHaveBeenCalledTimes(1);
  });

  it("hàng sau của cùng chứng từ: ô mã có mũi tên, ô khác để trống", () => {
    setup({ repeat: "code" }, "BNK-1");
    expect(screen.getByText("↳ BNK-1")).toBeInTheDocument();
    expect(setup({ repeat: "blank" }, "x").container).toBeEmptyDOMElement();
  });

  it("nút thêm chứng từ; hết tiền thì mờ nhưng vẫn bấm được để xem lý do", () => {
    const cell = { editable: true, link: true };
    const first = setup({ ...cell, add: { label: "Thêm, còn 4" } }, "HD1");
    fireEvent.click(screen.getByRole("button", { name: "Thêm, còn 4" }));
    expect(first.onAdd).toHaveBeenCalledTimes(1);
    first.unmount();
    const full = setup(
      { ...cell, add: { label: "Hết tiền", disabled: true } },
      "HD1",
    );
    const button = screen.getByRole("button", { name: "Hết tiền" });
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("title", "Hết tiền");
    fireEvent.click(button);
    expect(full.onAdd).toHaveBeenCalledTimes(1);
  });
});
