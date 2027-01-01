import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/v2/core/invoices/locales/invoices.locale";
import type { InvoiceRow } from "@/v2/core/invoices/domain/invoice.types";
import {
  mockLine,
  mockNoteLine,
} from "../components/organisms/invoice-items-section/InvoiceItemsSection.mock";
import {
  InvoiceShapeDetailDrawer,
  type InvoiceShapeDetailDrawerProps,
} from "./InvoiceShapeDetailDrawer";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const sampleInvoice: InvoiceRow = {
  id: "inv-1",
  direction: "IN",
  invoiceNo: "0001234",
  serialNo: "C26TGA",
  invoiceDate: "2026-10-01",
  partner: "Công ty A",
  taxCode: "0101010101",
  taxTab: "new",
  branchId: "b1",
  branchIds: ["b1"],
  branches: [{ id: "b1", code: "PQ", name: "Phổ Quang" }],
  preVat: 1000000,
  vat: 100000,
  total: 1100000,
  paid: 0,
  posting: "UNPOSTED",
  note: "Ghi chú mẫu",
  sellerName: "Công ty Bán",
  sellerTaxCode: "0101010101",
  buyerName: "Công ty Mua",
  providerCode: "MISA",
  lookupCode: "LOOK123",
  lookupUrl: "https://meinvoice.vn/tra-cuu",
};

function renderDrawer(props: Partial<InvoiceShapeDetailDrawerProps>) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <InvoiceShapeDetailDrawer
        invoice={sampleInvoice}
        open
        onClose={vi.fn()}
        {...props}
      />
    </QueryClientProvider>,
  );
}

describe("InvoiceShapeDetailDrawer", () => {
  it("renders view info, lookup details and switches to the partner tab", () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <InvoiceShapeDetailDrawer
          invoice={sampleInvoice}
          open
          onClose={vi.fn()}
          canEdit
          onSave={vi.fn().mockResolvedValue(undefined)}
        />
      </QueryClientProvider>,
    );

    expect(screen.getByText("Phổ Quang")).toBeInTheDocument();
    expect(screen.getByText("LOOK123")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("tab", { name: "Chi tiết theo Nhà cung cấp" }),
    );
    expect(screen.getAllByText("Công ty Bán").length).toBeGreaterThan(0);
    expect(screen.getByText("Công ty Mua")).toBeInTheDocument();
  });

  it("renders view mode as label-value rows without any input control", () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <InvoiceShapeDetailDrawer
          invoice={sampleInvoice}
          open
          onClose={vi.fn()}
        />
      </QueryClientProvider>,
    );

    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();

    fireEvent.click(
      screen.getByRole("tab", { name: "Chi tiết theo Nhà cung cấp" }),
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("supports edit mode and calls onSave with updated notes", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <InvoiceShapeDetailDrawer
          invoice={sampleInvoice}
          open
          mode="edit"
          onClose={vi.fn()}
          branchOptions={[{ value: "b1", label: "Phổ Quang" }]}
          onSave={onSave}
        />
      </QueryClientProvider>,
    );

    const textarea = screen.getByPlaceholderText("Nhập ghi chú nội bộ...");
    fireEvent.change(textarea, { target: { value: "Ghi chú mới" } });
    fireEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }));

    expect(onSave).toHaveBeenCalledWith({
      branchIds: ["b1"],
      notes: "Ghi chú mới",
    });
  });

  it("nút header chuyển xem sang sửa rồi quay về chế độ xem", () => {
    renderDrawer({ canEdit: true, onSave: vi.fn() });

    fireEvent.click(
      screen.getByRole("button", { name: /chế độ chỉnh sửa|edit mode/i }),
    );
    expect(
      screen.getByPlaceholderText("Nhập ghi chú nội bộ..."),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /Quay lại chế độ xem|back to view/i }),
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("tab cấn trừ chỉ hiện nút của cấn trừ, không hiện Lưu", () => {
    renderDrawer({
      mode: "edit",
      initialTab: "netoff",
      onSave: vi.fn(),
      netoffTab: {
        content: <p>nội dung cấn trừ</p>,
        actions: [{ label: "Cấn trừ ngay", onClick: vi.fn() }],
      },
    });

    expect(screen.getByText("nội dung cấn trừ")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cấn trừ ngay" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Lưu thay đổi" })).toBeNull();
  });

  it("còn phiếu cấn chưa gửi thì footer không có nút Đóng bỏ qua xác nhận", () => {
    renderDrawer({
      initialTab: "netoff",
      netoffTab: { content: <p>nội dung cấn trừ</p>, dirty: true },
    });
    expect(screen.queryByText("Đóng")).toBeNull();
  });

  it("tab con Dòng hàng có bảng kê, số dòng; Tài liệu & PDF là tab con riêng", () => {
    const onTabChange = vi.fn();
    renderDrawer({
      initialTab: "items",
      invoice: { ...sampleInvoice, items: [mockLine(), mockNoteLine] },
      onTabChange,
    });
    expect(screen.getByRole("tab", { name: /Dòng hàng.*2/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("Bìa nhựa 12 ngăn")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Tài liệu & PDF/ }));
    expect(onTabChange).toHaveBeenCalledWith("documents");
    expect(screen.queryByText("Bìa nhựa 12 ngăn")).toBeNull();
  });

  it("panel của module quyết định tab Hạch toán, Chứng từ liên kết, Lịch sử", () => {
    const { unmount } = renderDrawer({});
    expect(screen.queryByRole("tab", { name: "Hạch toán" })).toBeNull();
    expect(screen.queryByRole("tab", { name: /Lịch sử/ })).toBeNull();
    unmount();

    renderDrawer({
      panels: {
        accounting: <p>bút toán</p>,
        traceability: <p>sơ đồ</p>,
        partnerInvoices: <p>hóa đơn cùng đối tác</p>,
        history: <p>nhật ký</p>,
        historyCount: 3,
      },
    });
    fireEvent.click(screen.getByRole("tab", { name: "Hạch toán" }));
    expect(screen.getByText("bút toán")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Chứng từ liên kết" }));
    expect(screen.getByText("sơ đồ")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Lịch sử.*3/ }));
    expect(screen.getByText("nhật ký")).toBeInTheDocument();
    expect(screen.queryByText("Thông tin chung")).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: /theo Nhà cung cấp/ }));
    expect(screen.getByText("hóa đơn cùng đối tác")).toBeInTheDocument();
    // Về tab Chi tiết thì mở lại tab con đang xem dở.
    fireEvent.click(screen.getByRole("tab", { name: "Chi tiết" }));
    expect(screen.getByText("sơ đồ")).toBeInTheDocument();
  });

  it("tab đối tác có hai tab con; khóa partnerLines mở thẳng bảng kê", () => {
    const onTabChange = vi.fn();
    const { unmount } = renderDrawer({
      initialTab: "partnerLines",
      onTabChange,
      panels: {
        partnerInvoices: <p>ds hóa đơn</p>,
        partnerLines: <p>ds dòng</p>,
      },
    });
    expect(screen.getByText("ds dòng")).toBeInTheDocument();
    expect(screen.queryByText("ds hóa đơn")).toBeNull();
    fireEvent.click(
      screen.getByRole("tab", { name: "Hóa đơn cùng nhà cung cấp" }),
    );
    expect(screen.getByText("ds hóa đơn")).toBeInTheDocument();
    expect(onTabChange).toHaveBeenLastCalledWith("partner");
    unmount();

    // Module không cấp bảng kê thì về danh sách hóa đơn, không để trống.
    renderDrawer({
      initialTab: "partnerLines",
      panels: { partnerInvoices: <p>ds hóa đơn</p> },
    });
    expect(screen.getByText("ds hóa đơn")).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Bảng kê HHDV" })).toBeNull();
  });

  it("khóa partnerDebt mở thẳng phân tích công nợ; thiếu phần này thì về danh sách hóa đơn", () => {
    const { unmount } = renderDrawer({
      initialTab: "partnerDebt",
      panels: {
        partnerInvoices: <p>ds hóa đơn</p>,
        partnerDebt: <p>phân tích</p>,
      },
    });
    expect(screen.getByText("phân tích")).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: "Phân tích công nợ" }),
    ).toHaveAttribute("aria-selected", "true");
    unmount();

    renderDrawer({
      initialTab: "partnerDebt",
      panels: { partnerInvoices: <p>ds hóa đơn</p> },
    });
    expect(screen.getByText("ds hóa đơn")).toBeInTheDocument();
  });

  it("tab cấn trừ bị ẩn thì mở Dòng hàng thay vì để trống", () => {
    renderDrawer({ initialTab: "netoff" });
    expect(screen.getByText("Phổ Quang")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Dòng hàng/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("đầu drawer ghi chiều hóa đơn, tab Chi tiết hiện bên bán và bên mua", () => {
    const { unmount } = renderDrawer({});
    expect(screen.getByText("Hóa đơn mua vào: 0001234")).toBeInTheDocument();
    expect(screen.getByText("Nhà cung cấp: Công ty A")).toBeInTheDocument();
    expect(screen.getByText("Công ty Bán")).toBeInTheDocument();
    expect(screen.getByText("Công ty Mua")).toBeInTheDocument();
    unmount();

    renderDrawer({ invoice: { ...sampleInvoice, direction: "OUT" } });
    expect(screen.getByText("Hóa đơn bán ra: 0001234")).toBeInTheDocument();
    expect(screen.getByText("Khách hàng: Công ty A")).toBeInTheDocument();
  });

  it("dòng PDF gốc ở cột phải mở tab tài liệu; tab này có thanh PDF gốc, cột phải vẫn mở", () => {
    renderDrawer({
      originalPdfSection: <p>thanh pdf</p>,
      invoice: { ...sampleInvoice, pdfStatus: "AVAILABLE" },
    });
    expect(screen.queryByText("thanh pdf")).toBeNull();
    expect(screen.queryByText("LOOK123")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Đã có PDF" }));
    expect(screen.getByText("thanh pdf")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Tài liệu & PDF/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const side = () => screen.getByTestId("drawer-desktop-right-panel");
    expect(side()).toHaveAttribute("aria-hidden", "false");

    // Thu gọn một lần thì mọi tab con cùng thu gọn.
    fireEvent.click(screen.getByRole("button", { name: /cột thông tin phải/ }));
    expect(side()).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("tab", { name: /Dòng hàng/ }));
    expect(side()).toHaveAttribute("aria-hidden", "true");
    fireEvent.click(screen.getByRole("button", { name: /cột thông tin phải/ }));
    fireEvent.click(screen.getByRole("tab", { name: /Tài liệu & PDF/ }));
    expect(side()).toHaveAttribute("aria-hidden", "false");
  });

  it("chứng từ liên kết hiện từng phần; nút cấn trừ chỉ có ở phần Cấn trừ", () => {
    renderDrawer({
      panels: { traceability: <p>sơ đồ</p> },
      netoffTab: {
        content: <p>nội dung cấn trừ</p>,
        count: 2,
        links: <p>liên kết dòng tiền</p>,
        actions: [{ label: "Cấn trừ ngay", onClick: vi.fn() }],
      },
    });
    fireEvent.click(screen.getByRole("tab", { name: "Chứng từ liên kết" }));
    expect(screen.getByText("sơ đồ")).toBeInTheDocument();
    expect(screen.queryByText("nội dung cấn trừ")).toBeNull();
    expect(screen.queryByRole("button", { name: "Cấn trừ ngay" })).toBeNull();

    fireEvent.click(screen.getByRole("tab", { name: /^Cấn trừ.*2/ }));
    expect(screen.getByText("nội dung cấn trừ")).toBeInTheDocument();
    expect(screen.queryByText("sơ đồ")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Cấn trừ ngay" }),
    ).toBeInTheDocument();

    // Đổi tab rồi quay lại vẫn ở phần đang xem.
    fireEvent.click(screen.getByRole("tab", { name: /Dòng hàng/ }));
    fireEvent.click(screen.getByRole("tab", { name: "Chứng từ liên kết" }));
    expect(screen.getByText("nội dung cấn trừ")).toBeInTheDocument();
  });

  it("link mở thẳng cấn trừ vào đúng phần Cấn trừ, không phải sơ đồ", () => {
    renderDrawer({
      initialTab: "netoff",
      panels: { traceability: <p>sơ đồ</p> },
      netoffTab: { content: <p>nội dung cấn trừ</p> },
    });
    expect(screen.getByText("nội dung cấn trừ")).toBeInTheDocument();
    expect(screen.queryByText("sơ đồ")).toBeNull();
  });

  it("phân loại nằm trong Thông tin chung, không còn tài khoản ở cột phải", () => {
    renderDrawer({ invoice: { ...sampleInvoice, categoryName: "Phụ tùng" } });
    expect(screen.getByText("Phụ tùng")).toBeInTheDocument();
    expect(screen.queryByText("Thuộc tính mặc định")).toBeNull();
    expect(screen.queryByTestId("classification-accounts")).toBeNull();
  });

  it("đang sửa mà mở tài liệu thì form vẫn còn ở cột phải", () => {
    renderDrawer({ mode: "edit", initialTab: "documents", onSave: vi.fn() });
    expect(
      screen.getByPlaceholderText("Nhập ghi chú nội bộ..."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("drawer-desktop-right-panel")).toHaveAttribute(
      "aria-hidden",
      "false",
    );
  });
});
