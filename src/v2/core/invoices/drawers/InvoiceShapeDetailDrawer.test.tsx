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
  it("renders view info, lookup details and switches to Đối tượng tab", () => {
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

    fireEvent.click(screen.getByRole("tab", { name: "Đối tượng" }));
    expect(screen.getByText("Công ty Bán")).toBeInTheDocument();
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

    fireEvent.click(screen.getByRole("tab", { name: "Đối tượng" }));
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

  it("tab Dòng hàng đứng sau Thông tin, kèm số dòng và nội dung", () => {
    renderDrawer({
      initialTab: "items",
      invoice: { ...sampleInvoice, items: [mockLine(), mockNoteLine] },
    });
    const names = screen.getAllByRole("tab").map((tab) => tab.textContent);
    expect(names[0]).toContain("Thông tin");
    expect(names[1]).toMatch(/Dòng hàng.*2/);
    expect(screen.getByText("Bìa nhựa 12 ngăn")).toBeInTheDocument();
  });

  it("tab cấn trừ bị ẩn thì mở tab Thông tin thay vì để trống", () => {
    renderDrawer({ initialTab: "netoff" });
    expect(screen.getByText("Phổ Quang")).toBeInTheDocument();
  });
});
