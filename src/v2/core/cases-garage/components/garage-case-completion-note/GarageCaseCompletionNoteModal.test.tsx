import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  GARAGE_CASE_COMPLETION_NOTE_MAX,
  GarageCaseCompletionNoteModal,
} from "./GarageCaseCompletionNoteModal";

const setup = (initialNote?: string | null) => {
  const props = {
    onCancel: vi.fn(),
    onConfirm: vi.fn(),
  };
  render(
    <GarageCaseCompletionNoteModal
      open
      subject="51L-906.83"
      initialNote={initialNote}
      {...props}
    />,
  );
  return props;
};
const textarea = () => screen.getByRole("textbox");

describe("GarageCaseCompletionNoteModal", () => {
  it("tiêu đề có biển số, điền sẵn ghi chú cũ", () => {
    setup("Ghi chú cũ");
    expect(screen.getByText("Hoàn thành 51L-906.83")).toBeTruthy();
    expect((textarea() as HTMLTextAreaElement).value).toBe("Ghi chú cũ");
  });

  it("chỉ một nút Hoàn thành: có nhập gửi ghi chú đã cắt khoảng trắng, để trống gửi undefined", () => {
    const p = setup();
    fireEvent.change(textarea(), { target: { value: "  Thay lọc gió  " } });
    fireEvent.click(screen.getByRole("button", { name: "Hoàn thành" }));
    expect(p.onConfirm).toHaveBeenCalledWith("Thay lọc gió");
    fireEvent.change(textarea(), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Hoàn thành" }));
    expect(p.onConfirm).toHaveBeenLastCalledWith(undefined);
  });

  it("Quay lại gọi onCancel; không có nút hoàn thành không ghi chú", () => {
    const p = setup();
    expect(
      screen.queryByRole("button", { name: "Hoàn thành, không ghi chú" }),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Quay lại" }));
    expect(p.onCancel).toHaveBeenCalled();
  });

  it("quá độ dài tối đa thì khóa nút Hoàn thành", () => {
    setup();
    fireEvent.change(textarea(), {
      target: { value: "a".repeat(GARAGE_CASE_COMPLETION_NOTE_MAX + 1) },
    });
    expect(
      (screen.getByRole("button", { name: "Hoàn thành" }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });
});
