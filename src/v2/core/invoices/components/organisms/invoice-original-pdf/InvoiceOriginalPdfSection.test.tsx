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

  it("lỗi cần tải tay: hiện loại lỗi, số lần thử và đưa ô tải lên lên trước", () => {
    const { container } = render(
      <InvoiceOriginalPdfSection
        state={{
          pdfSource: "failed",
          pdfError: "reCAPTCHA",
          pdfFailKind: "manual",
          pdfAttempts: 2,
          pdfAttemptedAt: "2026-12-18T03:40:00.000Z",
        }}
        lookup={lookup}
        canEdit
      />,
    );
    expect(screen.getByText("Cần tải tay")).toBeInTheDocument();
    expect(screen.getByText(/Đã thử tự động 2 lần/)).toBeInTheDocument();
    expect(container.querySelector("[data-manual-first]")?.className).toContain(
      "flex-col-reverse",
    );
  });

  it("lỗi tạm: badge sẽ tự thử lại, giữ thứ tự nút như cũ", () => {
    const { container } = render(
      <InvoiceOriginalPdfSection
        state={{
          pdfSource: "failed",
          pdfError: "HTTP 502",
          pdfFailKind: "retryable",
        }}
        canEdit
      />,
    );
    expect(screen.getByText("Sẽ tự thử lại")).toBeInTheDocument();
    expect(container.querySelector("[data-manual-first]")).toBeNull();
  });

  it("cổng không có HĐ: badge riêng; đã có PDF thì không hiện loại lỗi", () => {
    const { rerender } = render(
      <InvoiceOriginalPdfSection
        state={{ pdfSource: "failed", pdfError: "x", pdfFailKind: "not_found" }}
      />,
    );
    expect(screen.getByText("Cổng không có HĐ")).toBeInTheDocument();
    rerender(
      <InvoiceOriginalPdfSection
        state={{
          pdfSource: "provider_original",
          pdfFileKey: "k",
          pdfFailKind: null,
        }}
      />,
    );
    expect(screen.queryByText("Cổng không có HĐ")).toBeNull();
  });
});
