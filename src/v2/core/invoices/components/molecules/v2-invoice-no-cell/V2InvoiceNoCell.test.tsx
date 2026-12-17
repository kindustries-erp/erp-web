import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "@/v2/core/invoices/locales/invoices.locale";
import { V2InvoiceNoCell } from "./V2InvoiceNoCell";

describe("V2InvoiceNoCell", () => {
  it("renders Eye detail button, invoiceNo, serialNo and two independent copy buttons", () => {
    const onOpen = vi.fn();
    render(
      <V2InvoiceNoCell
        invoice={{
          id: "inv-1",
          invoiceNo: "0001234",
          serialNo: "1C26TGA",
        }}
        onOpen={onOpen}
      />,
    );

    const detailBtn = screen.getByRole("button", {
      name: "Xem chi tiết hóa đơn",
    });
    fireEvent.click(detailBtn);
    expect(onOpen).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "0001234" }));
    expect(onOpen).toHaveBeenCalledTimes(2);

    expect(screen.getByText("1C26TGA")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy Số HĐ" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy Ký hiệu" }),
    ).toBeInTheDocument();
  });

  it("renders em-dash when both invoiceNo and serialNo are empty", () => {
    render(
      <V2InvoiceNoCell
        invoice={{ id: "inv-2", invoiceNo: "", serialNo: "" }}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
