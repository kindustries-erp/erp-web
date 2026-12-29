import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { InvoiceCopyCell } from "./InvoiceCopyCell";

describe("InvoiceCopyCell", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("copy đúng giá trị, không kích hoạt bấm dòng", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    const onRowClick = vi.fn();
    render(
      <div onClick={onRowClick}>
        <InvoiceCopyCell value=" 0101010101 " copyLabel="Copy MST" mono />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Copy MST" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("0101010101"));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("đánh dấu để bảng không bọc thêm tooltip làm dựng lại ô giữa lúc bấm", () => {
    render(<InvoiceCopyCell value="Công ty A" copyLabel="Copy" />);
    expect(
      screen.getByText("Công ty A").closest('[data-ellipsis-tooltip="true"]'),
    ).not.toBeNull();
  });

  it("không có giá trị thì hiện gạch, không có nút copy", () => {
    render(<InvoiceCopyCell value={null} copyLabel="Copy" />);
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
