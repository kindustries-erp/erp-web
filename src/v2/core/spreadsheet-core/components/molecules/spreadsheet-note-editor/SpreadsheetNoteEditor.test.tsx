import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpreadsheetNoteEditor } from "./SpreadsheetNoteEditor";

describe("SpreadsheetNoteEditor", () => {
  it("hiện ghi chú cũ, đếm ký tự, Lưu gửi nội dung mới", () => {
    const onSave = vi.fn();
    render(
      <SpreadsheetNoteEditor
        addr="B2"
        initialNote="cũ"
        onSave={onSave}
        onClose={vi.fn()}
      />,
    );
    const input = document.querySelector(
      '[data-note-input="true"]',
    ) as HTMLTextAreaElement;
    expect(input.value).toBe("cũ");
    expect(input.maxLength).toBe(1000);
    fireEvent.change(input, { target: { value: "mới" } });
    expect(screen.getByText("3/1000")).toBeInTheDocument();
    fireEvent.click(document.querySelector('[data-note-save="true"]')!);
    expect(onSave).toHaveBeenCalledWith("mới");
  });

  it("addr null thì không mở", () => {
    render(
      <SpreadsheetNoteEditor
        addr={null}
        initialNote=""
        onSave={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(document.querySelector('[data-note-input="true"]')).toBeNull();
  });
});
