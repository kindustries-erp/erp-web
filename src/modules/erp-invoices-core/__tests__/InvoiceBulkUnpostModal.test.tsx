// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { InvoiceBulkUnpostModal } from "../components/organisms/invoice-bulk-unpost-modal";
import { erpInvoicesCoreApi } from "../api/erpInvoicesCoreApi";

vi.mock("@tanstack/react-query", () => ({
  useQueries: vi.fn().mockReturnValue([]),
  useMutation: vi
    .fn()
    .mockImplementation(({ mutationFn, onSuccess, onError }: any) => ({
      mutate: () => {
        mutationFn().then(onSuccess).catch(onError);
      },
      isPending: false,
    })),
}));

vi.mock("../api/erpInvoicesCoreApi", () => ({
  erpInvoicesCoreApi: { unpostInvoice: vi.fn(), get: vi.fn() },
}));

const onSuccess = vi.fn();
const invoices: any[] = [
  { id: "inv-1", postingStatus: "POSTED" },
  { id: "inv-2", postingStatus: "UNPOSTED" },
];

const renderModal = (ids: string[]) =>
  render(
    <InvoiceBulkUnpostModal
      open
      onClose={vi.fn()}
      onSuccess={onSuccess}
      invoices={invoices}
      selectedInvoiceIds={ids}
    />,
  );

describe("InvoiceBulkUnpostModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("chỉ gỡ hóa đơn đã ghi sổ và báo số bỏ qua", async () => {
    vi.mocked(erpInvoicesCoreApi.unpostInvoice).mockResolvedValue({} as any);
    renderModal(["inv-1", "inv-2"]);
    expect(screen.getByText(/Đã bỏ qua 1 hóa đơn/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Hủy hạch toán" }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalled());
    expect(erpInvoicesCoreApi.unpostInvoice).toHaveBeenCalledTimes(1);
    expect(erpInvoicesCoreApi.unpostInvoice).toHaveBeenCalledWith("inv-1");
  });

  it("không có hóa đơn đã ghi sổ thì khóa nút xác nhận", () => {
    renderModal(["inv-2"]);
    expect(
      screen
        .getByRole("button", { name: "Hủy hạch toán" })
        .hasAttribute("disabled"),
    ).toBe(true);
  });
});
