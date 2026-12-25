import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@/v2/core/invoices/locales/invoices.locale";
import { InvoicePartnerCell } from "./InvoicePartnerCell";

describe("InvoicePartnerCell", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("copy riêng tên và MST, không kích hoạt bấm dòng", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    const onRowClick = vi.fn();
    render(
      <div onClick={onRowClick}>
        <InvoicePartnerCell name="Công ty A" taxCode="0101010101" />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Copy tên đối tác" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("Công ty A"));
    fireEvent.click(screen.getByRole("button", { name: "Copy MST" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("0101010101"));
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it("đánh dấu để bảng không bọc thêm tooltip làm dựng lại ô giữa lúc bấm", () => {
    render(<InvoicePartnerCell name="Công ty A" taxCode="1" />);
    expect(
      screen.getByText("Công ty A").closest('[data-ellipsis-tooltip="true"]'),
    ).not.toBeNull();
  });

  it("thiếu giá trị nào thì không có nút copy của giá trị đó", () => {
    render(<InvoicePartnerCell name="" taxCode={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
