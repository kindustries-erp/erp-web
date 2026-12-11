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

const renderInvoices = (canUpdate: boolean) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowDrawerInvoices record={record} canUpdate={canUpdate} />
    </QueryClientProvider>,
  );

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
});
