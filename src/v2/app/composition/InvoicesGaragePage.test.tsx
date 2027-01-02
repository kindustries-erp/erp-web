import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { InvoicesGaragePage } from "./InvoicesGaragePage";

const permission = vi.hoisted(() => ({ allowed: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: ({ action }: { action: string }) =>
    permission.allowed || action === "read" || action === "READ",
  useV2PermissionChecker:
    () =>
    ({ action }: { action: string }) =>
      permission.allowed || action === "read" || action === "READ",
}));
vi.mock("react-chartjs-2", () => {
  const stub = () => () => <div />;
  return { Bar: stub(), Line: stub(), Doughnut: stub() };
});

const DRAFTS = "/api/v2/einvoice-drafts-finance";
const base = {
  invoiceSeries: "C26TWK",
  totalAmountWithTax: 1_080_000,
  portalUrl: "https://vinvoice.viettel.vn/list",
  editUrl: null,
  invoiceNo: null,
  errorMessage: null,
  createdAt: "2026-12-22T03:00:00Z",
  financeInvoiceId: null,
  manual: null,
};
const manualRow = {
  ...base,
  id: "m1",
  documentType: "MANUAL",
  documentId: "doc-1",
  documentCode: "HDN-261222-AAAAAA",
  status: "SENT",
  transactionUuid: "HDN-261222-AAAAAA-KH1-xyz",
  summary: { buyerName: "Công ty A", buyerTaxCode: "0100110768" },
  manual: {
    buyer: { name: "Công ty A", taxCode: "0100110768", address: "Hà Nội" },
    lines: [
      { itemName: "Tư vấn", quantity: 2, unitPrice: 500_000, taxRate: 8 },
    ],
    note: null,
  },
};
const garageRow = {
  ...base,
  id: "g1",
  documentType: "GARAGE_CASE",
  documentId: "case-1",
  documentCode: "GR-PDV-0001",
  status: "SENT",
  transactionUuid: "GR-PDV-0001-KH1-abc",
  summary: { buyerName: "Chị Sương", buyerTaxCode: null },
};

let get: ReturnType<typeof vi.spyOn>;
let post: ReturnType<typeof vi.spyOn>;

const renderDrafts = () => {
  window.history.replaceState(null, "", "/invoices-finance?tab=drafts");
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <div style={{ height: 800 }}>
        <InvoicesGaragePage />
      </div>
    </QueryClientProvider>,
  );
};
const openMenu = async (code: string, item: string) => {
  const cell = await screen.findByText(code);
  fireEvent.contextMenu(cell);
  fireEvent.click(await screen.findByRole("menuitem", { name: item }));
};
const type = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("Tab Hóa đơn nháp của /invoices-finance", () => {
  beforeEach(() => {
    permission.allowed = true;
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width: 1280,
      height: 900,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });
    get = vi.spyOn(v2HttpClient, "get").mockImplementation(((url: string) =>
      Promise.resolve({
        data: url.startsWith(DRAFTS)
          ? {
              items: [manualRow, garageRow],
              pagination: { page: 1, pageSize: 20, total: 2 },
            }
          : url.endsWith("/vat-rate-settings")
            ? { data: [{ id: "a", rate: 8, effectiveFrom: "2025-07-01" }] }
            : url.endsWith("/einvoice-drafts")
              ? { items: [], extraData: { availableRoles: [], portalUrl: "" } }
              : { items: [], pagination: { total: 0 } },
      })) as never);
    post = vi
      .spyOn(v2HttpClient, "post")
      .mockResolvedValue({ data: { created: true, draft: {} } } as never);
  });
  afterEach(() => vi.restoreAllMocks());

  it("hiện cả nháp nhập tay và nháp phiếu garage", async () => {
    renderDrafts();
    expect(await screen.findByText("HDN-261222-AAAAAA")).toBeInTheDocument();
    expect(screen.getByText("GR-PDV-0001")).toBeInTheDocument();
    expect(screen.getByText("Phiếu garage")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith(DRAFTS, {
      params: expect.objectContaining({ page: 1, pageSize: 20 }),
    });
  });

  it("nhập tay: thiếu dữ liệu thì không gửi, đủ thì gửi kèm mã form cố định", async () => {
    renderDrafts();
    fireEvent.click(await screen.findByTestId("einvoice-draft-create"));
    fireEvent.click(await screen.findByRole("button", { name: "Nhập tay" }));
    const dialog = await screen.findByRole("dialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Tạo nháp" }));
    expect(await within(dialog).findByText("Nhập tên người mua")).toBeVisible();
    expect(post).not.toHaveBeenCalled();

    type("Tên người mua / đơn vị", "Nguyễn A");
    type("Tên hàng hóa, dịch vụ 1", "Rửa xe");
    const price = screen.getByLabelText("Đơn giá trước thuế 1");
    fireEvent.focus(price);
    fireEvent.change(price, { target: { value: "100000" } });
    fireEvent.blur(price);
    expect(screen.getByTestId("einvoice-draft-totals")).toHaveTextContent(
      "108.000",
    );
    post.mockRejectedValueOnce(new Error("timeout"));
    const submit = within(dialog).getByRole("button", { name: "Tạo nháp" });
    fireEvent.click(submit);
    await waitFor(() => expect(post).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);
    await waitFor(() => expect(post).toHaveBeenCalledTimes(2));
    const [first, second] = post.mock.calls;
    expect(first[0]).toBe(`${DRAFTS}/manual`);
    expect(first[1]).toMatchObject({
      buyer: { name: "Nguyễn A", taxCode: null },
      lines: [{ itemName: "Rửa xe", unitPrice: 100_000, taxRate: 8 }],
    });
    expect((second[1] as { documentId: string }).documentId).toBe(
      (first[1] as { documentId: string }).documentId,
    );
    await waitFor(() =>
      expect(screen.queryByTestId("einvoice-draft-form")).toBeNull(),
    );
  });

  it("cập nhật nháp nhập tay: nhắc xóa nháp cũ, lỗi 409 hiện trong hộp", async () => {
    renderDrafts();
    await openMenu("HDN-261222-AAAAAA", "Cập nhật nháp");
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByRole("link", { name: /Mở danh sách nháp/ }),
    ).toHaveAttribute("href", base.portalUrl);
    post.mockRejectedValueOnce({
      response: { status: 409, data: { message: "Nháp cũ vẫn còn" } },
    });
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Đã xóa, tạo nháp mới" }),
    );
    expect(await within(dialog).findByText("Nháp cũ vẫn còn")).toBeVisible();
    expect(post).toHaveBeenCalledWith(`${DRAFTS}/m1/replace`, {
      manual: expect.objectContaining({
        lines: [expect.objectContaining({ itemName: "Tư vấn" })],
      }),
    });
  });

  it("nháp garage: mở hộp nháp của đúng phiếu", async () => {
    renderDrafts();
    await openMenu("GR-PDV-0001", "Mở nháp của phiếu");
    expect(
      await screen.findByTestId("garage-case-einvoice-panel"),
    ).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith(
      "/api/v2/cases-garage/case-1/einvoice-drafts",
      expect.anything(),
    );
  });

  it("chọn phiếu garage: tìm phiếu mọi trạng thái, trừ đã hủy", async () => {
    renderDrafts();
    fireEvent.click(await screen.findByTestId("einvoice-draft-create"));
    fireEvent.click(
      await screen.findByRole("button", { name: "Từ phiếu garage" }),
    );
    expect(await screen.findByTestId("einvoice-case-picker")).toBeVisible();
    await waitFor(() =>
      expect(get).toHaveBeenCalledWith("/api/v2/cases-garage", {
        params: expect.objectContaining({
          column_filters:
            '{"status":["INTAKE","QUOTED","IN_PROGRESS","COMPLETED"]}',
        }),
      }),
    );
  });
});
