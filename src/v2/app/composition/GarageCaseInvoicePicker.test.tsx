import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { GarageCaseInvoicePicker } from "./GarageCaseInvoicePicker";

const modal = vi.fn((props: Record<string, unknown>) => (props ? null : null));
vi.mock("@/v2/core/invoices", () => ({
  V2InvoiceSelectionModal: (props: Record<string, unknown>) => modal(props),
}));

describe("GarageCaseInvoicePicker", () => {
  it("mở trên drawer Chứng từ liên kết (z-index 60): đặt lớp z-[75] và nền z-[74]", () => {
    render(
      <GarageCaseInvoicePicker
        open
        onClose={vi.fn()}
        existingInvoiceIds={[]}
        onSelect={vi.fn()}
      />,
    );
    expect(modal).toHaveBeenCalledWith(
      expect.objectContaining({
        className: "z-[75]",
        overlayClassName: "z-[74]",
      }),
    );
  });

  it("chuyển hóa đơn đã chọn sang dạng của phiếu garage", () => {
    const onSelect = vi.fn();
    render(
      <GarageCaseInvoicePicker
        open
        onClose={vi.fn()}
        existingInvoiceIds={[]}
        onSelect={onSelect}
      />,
    );
    const props = modal.mock.calls[modal.mock.calls.length - 1]?.[0] as {
      onSelect: (inv: Record<string, unknown>) => void;
    };
    props.onSelect({ id: "i1", invoiceNo: "12", direction: "OUT", extra: 1 });
    expect(onSelect).toHaveBeenCalledWith({
      id: "i1",
      invoiceNo: "12",
      direction: "OUT",
    });
  });
});
