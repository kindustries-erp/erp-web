import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2PendingFilesField } from "./V2PendingFilesField";

const file = (name: string) =>
  new File(["x"], name, { type: "application/pdf" });

const pick = (files: File[]) => {
  const input = document.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;
  fireEvent.change(input, { target: { files } });
};

describe("V2PendingFilesField", () => {
  it("chọn tệp thì gọi onAdd, bấm X thì gọi onRemove đúng vị trí", () => {
    const onAdd = vi.fn();
    const onRemove = vi.fn();
    render(
      <V2PendingFilesField
        files={[file("a.pdf"), file("b.pdf")]}
        onAdd={onAdd}
        onRemove={onRemove}
      />,
    );
    pick([file("c.pdf")]);
    expect(onAdd).toHaveBeenCalledWith([
      expect.objectContaining({ name: "c.pdf" }),
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Bỏ tệp b.pdf" }));
    expect(onRemove).toHaveBeenCalledWith(1);
  });

  it("maxFiles: chỉ nhận phần còn lại và báo bỏ qua phần vượt", () => {
    const onAdd = vi.fn();
    render(
      <V2PendingFilesField
        files={[file("a.pdf")]}
        maxFiles={2}
        onAdd={onAdd}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.getByText(/Tối đa 2 tệp/)).toBeInTheDocument();
    pick([file("b.pdf"), file("c.pdf")]);
    expect(onAdd).toHaveBeenCalledWith([
      expect.objectContaining({ name: "b.pdf" }),
    ]);
    expect(screen.getByText(/Một số tệp bị bỏ qua/)).toBeInTheDocument();
  });

  it("đủ maxFiles thì ẩn ô chọn tệp", () => {
    render(
      <V2PendingFilesField
        files={[file("a.pdf"), file("b.pdf"), file("c.pdf")]}
        maxFiles={3}
        onAdd={vi.fn()}
        onRemove={vi.fn()}
      />,
    );
    expect(screen.getByTestId("v2-pending-files-full")).toHaveTextContent(
      "Đã đủ 3 tệp",
    );
    expect(document.querySelector('input[type="file"]')).toBeNull();
  });
});
