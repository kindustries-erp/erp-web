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

    const serial = screen.getByText("1C26TGA");
    expect(serial.closest(".flex")).toContainElement(
      screen.getByRole("button", { name: "0001234" }),
    );
    expect(
      screen.getByRole("button", { name: "Copy Số HĐ" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy Ký hiệu" }),
    ).toBeInTheDocument();
  });

  it("tắt showSerial thì chỉ còn số hóa đơn", () => {
    render(
      <V2InvoiceNoCell
        invoice={{ id: "inv-1", invoiceNo: "0001234", serialNo: "1C26TGA" }}
        onOpen={vi.fn()}
        showSerial={false}
      />,
    );
    expect(screen.getByRole("button", { name: "0001234" })).toBeInTheDocument();
    expect(screen.queryByText("1C26TGA")).toBeNull();
    expect(screen.queryByRole("button", { name: "Copy Ký hiệu" })).toBeNull();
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

  it("hiện tối đa 2 hóa đơn liên quan, bấm để mở hóa đơn kia", () => {
    const onOpen = vi.fn();
    const onOpenRelated = vi.fn();
    render(
      <V2InvoiceNoCell
        invoice={{
          id: "inv-3",
          invoiceNo: "1474",
          serialNo: "C26T",
          taxInvoiceStatus: 5,
          relations: ["1830", "1831", "1832"].map((invoiceNo) => ({
            role: "ADJUSTED_BY" as const,
            id: `id-${invoiceNo}`,
            invoiceNo,
          })),
        }}
        onOpen={onOpen}
        onOpenRelated={onOpenRelated}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "1830" }));
    expect(onOpenRelated).toHaveBeenCalledWith("id-1830");
    expect(onOpen).not.toHaveBeenCalled();
    expect(screen.queryByText("1832")).toBeNull();
    expect(screen.getByText("+1")).toBeInTheDocument();
  });

  it("hóa đơn điều chỉnh chưa có liên kết thì cảnh báo chưa rõ hóa đơn gốc", () => {
    render(
      <V2InvoiceNoCell
        invoice={{
          id: "inv-4",
          invoiceNo: "9",
          serialNo: "C26T",
          taxInvoiceStatus: 3,
        }}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByText("Chưa rõ HĐ gốc")).toBeInTheDocument();
  });
});
