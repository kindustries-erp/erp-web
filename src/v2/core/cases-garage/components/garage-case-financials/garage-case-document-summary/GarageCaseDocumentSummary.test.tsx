import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../garageCaseFinancials.locale";
import {
  linkedInvoice,
  settlement,
} from "../mocks/garageCaseFinancials.fixture";
import { GarageCaseDocumentKind } from "../garageCaseFinancials.type";
import { GarageCaseDocumentSummary } from "./GarageCaseDocumentSummary";

describe("GarageCaseDocumentSummary", () => {
  it("khoản thu: hiện số tham chiếu, ngân hàng, người trả; không có ô nhập; đóng được", () => {
    const onClose = vi.fn();
    render(
      <GarageCaseDocumentSummary
        document={{
          kind: GarageCaseDocumentKind.SETTLEMENT,
          record: settlement({ payerType: "BH" }),
        }}
        onClose={onClose}
      />,
    );
    const box = screen.getByTestId("garage-case-document-summary");
    expect(box).toHaveTextContent("FT123");
    expect(box).toHaveTextContent("VCB");
    expect(box).toHaveTextContent("0123456789");
    expect(box).toHaveTextContent(/Bảo hiểm|Insurer/);
    expect(box).toHaveTextContent(/bản tóm tắt|summary/);
    expect(box).not.toHaveTextContent(/Sổ quỹ|Cash book/);
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Đóng|Close/ }));
    expect(onClose).toHaveBeenCalled();
  });

  it("hóa đơn đã xóa thì cảnh báo; số thiếu thì bỏ dòng", () => {
    render(
      <GarageCaseDocumentSummary
        document={{
          kind: GarageCaseDocumentKind.INVOICE,
          record: linkedInvoice({ isInvoiceDeleted: true, vatAmount: null }),
        }}
        onClose={vi.fn()}
      />,
    );
    const box = screen.getByTestId("garage-case-document-summary");
    expect(box).toHaveTextContent("1C26TAA");
    expect(box).toHaveTextContent(/đã bị xóa|has been deleted/);
    expect(box).not.toHaveTextContent(/Thuế GTGT|VAT amount/);
  });

  it("không có chứng từ thì không mở", () => {
    render(<GarageCaseDocumentSummary document={null} onClose={vi.fn()} />);
    expect(screen.queryByTestId("garage-case-document-summary")).toBeNull();
  });

  it("có chứng từ gốc thì có nút mở, bỏ ghi chú chỉ tóm tắt", () => {
    const onOpenSource = vi.fn();
    render(
      <GarageCaseDocumentSummary
        document={{
          kind: GarageCaseDocumentKind.INVOICE,
          record: linkedInvoice(),
        }}
        onClose={vi.fn()}
        onOpenSource={onOpenSource}
      />,
    );
    expect(
      screen.getByTestId("garage-case-document-summary"),
    ).not.toHaveTextContent(/bản tóm tắt/);
    fireEvent.click(screen.getByRole("button", { name: "Mở chứng từ gốc" }));
    expect(onOpenSource).toHaveBeenCalled();
  });
});
