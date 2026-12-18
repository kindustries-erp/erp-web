import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { InvoiceOriginalPdfSection } from "./InvoiceOriginalPdfSection";

const lookup = {
  providerCode: "VIETTEL",
  providerName: "Viettel S-Invoice",
  msttcgp: null,
  lookupCode: "SECRET1",
  lookupUrl: "https://vinvoice.viettel.vn/utilities/invoice-search",
  hints: [],
};

describe("InvoiceOriginalPdfSection", () => {
  it("hiện lỗi tải, thông tin tra cứu và gọi tải lại", () => {
    const onDownload = vi.fn();
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    render(
      <InvoiceOriginalPdfSection
        state={{ pdfSource: "failed", pdfError: "Captcha sai" }}
        lookup={lookup}
        canEdit
        onDownload={onDownload}
      />,
    );
    expect(screen.getByText("Tải lỗi")).toBeInTheDocument();
    expect(screen.getByText("Captcha sai")).toBeInTheDocument();
    expect(screen.getByText("SECRET1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Tải PDF gốc/ }));
    expect(onDownload).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: /Mở cổng tra cứu/ }));
    expect(open).toHaveBeenCalledWith(
      lookup.lookupUrl,
      "_blank",
      "noopener,noreferrer",
    );
    open.mockRestore();
  });

  it("không có quyền sửa thì không có nút tải và tải lên", () => {
    render(
      <InvoiceOriginalPdfSection
        state={{ pdfSource: "provider_original", pdfFileKey: "k" }}
      />,
    );
    expect(screen.getByText("PDF gốc NCC")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Tải/ })).toBeNull();
  });

  it("tải lên một PDF hợp lệ gọi onUpload", () => {
    const onUpload = vi.fn();
    const { container } = render(
      <InvoiceOriginalPdfSection
        state={{ pdfSource: "provider_original", pdfFileKey: "k" }}
        canEdit
        onUpload={onUpload}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Tải lại PDF gốc/ }),
    ).toBeInTheDocument();
    const input = container.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const file = new File(["%PDF-1.7"], "hd.pdf", { type: "application/pdf" });
    fireEvent.change(input, { target: { files: [file] } });
    expect(onUpload).toHaveBeenCalledWith(file);
  });
});
