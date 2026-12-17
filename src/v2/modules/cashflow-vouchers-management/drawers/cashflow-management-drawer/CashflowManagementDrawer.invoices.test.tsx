import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const links = vi.hoisted(() => ({
  suggestions: vi.fn(),
  link: vi.fn(),
  unlink: vi.fn(),
}));
vi.mock("../../api/cashflowInvoiceLinksApi", () => ({
  cashflowInvoiceLinksApi: links,
}));

import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import "../../cashflowManagement.locale";
import { CashflowDrawerInvoices } from "./CashflowManagementDrawer.invoices";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";

const record = {
  id: "v1",
  linkedInvoices: [],
} as unknown as CashflowManagementDetail;

const renderInvoices = (
  canUpdate: boolean,
  canReadInvoices = true,
  value: CashflowManagementDetail = record,
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowDrawerInvoices
        record={value}
        canUpdate={canUpdate}
        canReadInvoices={canReadInvoices}
      />
    </QueryClientProvider>,
  );

const linked = (kind: "LINK" | "NET_OFF", invoiceNo: string) => ({
  invoiceId: invoiceNo,
  kind,
  invoiceNo,
  serialNo: "C26T",
  invoiceDate: "2026-11-01",
  partnerName: "NCC A",
  totalAmount: 1000,
  netOffAmount: kind === "NET_OFF" ? 1000 : null,
});
const mixed = {
  id: "v1",
  linkedInvoices: [linked("LINK", "77"), linked("NET_OFF", "88")],
} as unknown as CashflowManagementDetail;

describe("CashflowDrawerInvoices", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    links.suggestions.mockResolvedValue([
      {
        invoiceId: "i1",
        code: "HD-1",
        invoiceNo: "12",
        issueDate: null,
        amount: 100000,
        score: 80,
        reasons: [],
      },
    ]);
  });

  it("gắn hóa đơn gợi ý với nguồn SUGGESTION", async () => {
    links.link.mockResolvedValue({ linkedCount: 1, skippedCount: 0 });
    renderInvoices(true);
    await userEvent.click(
      await screen.findByRole("button", { name: /(Gắn|Link) 12/ }),
    );
    await waitFor(() =>
      expect(links.link).toHaveBeenCalledWith("v1", ["i1"], "SUGGESTION"),
    );
  });

  it("API từ chối thì báo lỗi", async () => {
    links.link.mockRejectedValue(new Error("Hóa đơn đã hủy"));
    const toast = vi.spyOn(useV2ToastStore.getState(), "showToast");
    renderInvoices(true);
    await userEvent.click(
      await screen.findByRole("button", { name: /(Gắn|Link) 12/ }),
    );
    await waitFor(() => expect(links.link).toHaveBeenCalled());
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({ variant: "destructive" }),
      ),
    );
  });

  it("không có quyền sửa thì không tải gợi ý", () => {
    renderInvoices(false);
    expect(links.suggestions).not.toHaveBeenCalled();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("gõ từ khóa thì tìm trên server và gắn với nguồn MANUAL", async () => {
    links.link.mockResolvedValue({ linkedCount: 1, skippedCount: 0 });
    renderInvoices(true);
    await userEvent.type(screen.getByRole("textbox"), "1500000{Enter}");
    await waitFor(() =>
      expect(links.suggestions).toHaveBeenCalledWith("v1", "1500000"),
    );
    await userEvent.click(
      await screen.findByRole("button", { name: /(Gắn|Link) 12/ }),
    );
    await waitFor(() =>
      expect(links.link).toHaveBeenCalledWith("v1", ["i1"], "MANUAL"),
    );
  });

  it("chỉ liệt kê liên kết tra cứu, dòng cấn trừ chỉ được đếm", () => {
    renderInvoices(false, true, mixed);
    expect(screen.getByText("C26T 77")).toBeInTheDocument();
    expect(screen.queryByText("C26T 88")).not.toBeInTheDocument();
    expect(screen.getByText(/^1 /)).toBeInTheDocument();
  });

  it("thiếu quyền xem hóa đơn: vẫn xem đủ danh sách, không tìm và không gọi API", () => {
    renderInvoices(true, false, mixed);
    expect(screen.getByText("C26T 77")).toBeInTheDocument();
    expect(screen.getByText("C26T 88")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(links.suggestions).not.toHaveBeenCalled();
  });
  it("dừng gõ sau dấu cách thì ô tìm giữ nguyên chữ đang gõ", async () => {
    renderInvoices(true);
    await userEvent.type(screen.getByRole("textbox"), "NCC ");
    await waitFor(() =>
      expect(links.suggestions).toHaveBeenCalledWith("v1", "NCC"),
    );
    expect(screen.getByRole("textbox")).toHaveValue("NCC ");
  });
});
