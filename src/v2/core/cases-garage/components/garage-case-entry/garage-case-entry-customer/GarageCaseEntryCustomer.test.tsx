import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryCustomer } from "./GarageCaseEntryCustomer";

const sample = caseDetail({
  origin: "NATIVE",
  customerName: "Công ty A",
  customerPhone: "84901234567",
  customerCode: "KH01",
  requestDescription: "Kiểm tra phanh trước",
  quoteDetail: quoteDetail({
    customerAddress: "123 Lê Lợi",
    taxCode: "0312345678",
    driverName: "Anh Nam",
  }),
});

describe("GarageCaseEntryCustomer", () => {
  it("chế độ xem: hiện đủ thông tin khách từ header và quote", () => {
    render(<GarageCaseEntryCustomer record={sample} />);
    expect(screen.getByText("Công ty A")).toBeTruthy();
    expect(screen.getByText("KH01")).toBeTruthy();
    expect(screen.getByText("123 Lê Lợi")).toBeTruthy();
    expect(screen.getByText("0312345678")).toBeTruthy();
    expect(screen.getByText("Anh Nam")).toBeTruthy();
    expect(screen.getByText("Kiểm tra phanh trước")).toBeTruthy();
    const labels = screen
      .getAllByText(
        /^(Mã khách hàng|Số điện thoại|Khách hàng|Tên in trên phiếu|Địa chỉ|Mã số thuế|Tên lái xe|Đối tượng thanh toán|Yêu cầu của khách)$/,
      )
      .map((el) => el.textContent);
    expect(labels.slice(0, 4)).toEqual([
      "Mã khách hàng",
      "Số điện thoại",
      "Khách hàng",
      "Tên in trên phiếu",
    ]);
    expect(labels[labels.length - 1]).toBe("Yêu cầu của khách");
  });

  it("chế độ sửa: cập nhật cả draft header và draft quote", () => {
    const onHeaderChange = vi.fn();
    const onQuoteChange = vi.fn();
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <GarageCaseEntryCustomer
          record={sample}
          headerDraft={createGarageCaseHeaderDraft(sample)}
          quoteDraft={createGarageCaseQuoteDraft(sample)}
          onHeaderChange={onHeaderChange}
          onQuoteChange={onQuoteChange}
        />
      </QueryClientProvider>,
    );
    fireEvent.change(screen.getByLabelText("Khách hàng"), {
      target: { value: "Công ty B" },
    });
    expect(onHeaderChange).toHaveBeenCalledWith(
      expect.objectContaining({ customerName: "Công ty B" }),
    );
    fireEvent.change(screen.getByLabelText("Địa chỉ"), {
      target: { value: "456 Hai Bà Trưng" },
    });
    expect(onQuoteChange).toHaveBeenCalledWith(
      expect.objectContaining({ customerAddress: "456 Hai Bà Trưng" }),
    );
    fireEvent.change(screen.getByLabelText("Yêu cầu của khách"), {
      target: { value: "Thay má phanh" },
    });
    expect(onHeaderChange).toHaveBeenCalledWith(
      expect.objectContaining({ requestDescription: "Thay má phanh" }),
    );
  });

  it("form tạo phiếu: ghi chú lần trước hiện sau Yêu cầu của khách, bấm mã phiếu mở phiếu cũ", () => {
    const onOpenCase = vi.fn();
    const { container } = render(
      <GarageCaseEntryCustomer
        record={sample}
        plateLookup={{
          suggest: vi.fn(),
          pick: vi.fn(),
          previousNote: {
            note: "Má phanh trước còn mỏng",
            caseId: "c0",
            caseCode: "VV-1",
            completedAt: null,
          },
          onOpenCase,
        }}
      />,
    );
    const text = container.textContent ?? "";
    expect(text.indexOf("Kiểm tra phanh trước")).toBeLessThan(
      text.indexOf("Má phanh trước còn mỏng"),
    );
    fireEvent.click(screen.getByRole("button", { name: "Mở phiếu VV-1" }));
    expect(onOpenCase).toHaveBeenCalledWith("c0");
  });

  it("nhóm thêm (Bảo hiểm) hiện ngay dưới lưới, trước ghi chú lần trước", () => {
    const { container } = render(
      <GarageCaseEntryCustomer
        record={sample}
        plateLookup={{
          suggest: vi.fn(),
          pick: vi.fn(),
          previousNote: {
            note: "Ghi chú cũ",
            caseId: "c0",
            caseCode: "VV-1",
            completedAt: null,
          },
        }}
      >
        <p>Nhóm bảo hiểm</p>
      </GarageCaseEntryCustomer>,
    );
    const text = container.textContent ?? "";
    expect(text.indexOf("Yêu cầu của khách")).toBeLessThan(
      text.indexOf("Nhóm bảo hiểm"),
    );
    expect(text.indexOf("Nhóm bảo hiểm")).toBeLessThan(
      text.indexOf("Ghi chú cũ"),
    );
  });

  it("không có ghi chú lần trước thì không có khung nhắc", () => {
    render(<GarageCaseEntryCustomer record={sample} />);
    expect(screen.queryByTestId("garage-case-previous-note")).toBeNull();
  });
});
