import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { useInvoiceDetailQuery } from "../api/queries/useInvoiceDetailQuery";
import { InvoiceDetailDrawerById } from "./InvoiceDetailDrawerById";
// Nạp locale của họ hóa đơn (drawer thật bị mock).
import "@/v2/core/invoices";

vi.mock("../api/queries/useInvoiceDetailQuery", () => ({
  useInvoiceDetailQuery: vi.fn(),
}));
vi.mock("./InvoiceDrawerWithNetoff", () => ({
  InvoiceDrawerWithNetoff: ({ invoice }: { invoice: { id: string } }) => (
    <div data-testid="invoice-drawer">{invoice.id}</div>
  ),
}));
vi.mock("@/v2/shared/components", () => ({
  V2DrawerSize: { MD: "md" },
  V2StandardDrawer: ({
    loading,
    error,
  }: {
    loading?: boolean;
    error?: string | null;
  }) => <div data-testid="shell">{loading ? "loading" : error}</div>,
}));

const query = vi.mocked(useInvoiceDetailQuery);
const set = (state: Record<string, unknown>) =>
  query.mockReturnValue(state as never);

describe("InvoiceDetailDrawerById", () => {
  beforeEach(() => query.mockReset());

  it("tải theo id; có dữ liệu thì mở drawer hóa đơn", () => {
    set({ data: { id: "inv-1" }, isPending: false, error: null });
    render(
      <InvoiceDetailDrawerById invoiceId="inv-1" open onClose={vi.fn()} />,
    );
    expect(query).toHaveBeenCalledWith("inv-1");
    expect(screen.getByTestId("invoice-drawer")).toHaveTextContent("inv-1");
  });

  it("đang tải thì hiện vỏ đang tải; lỗi thì báo lỗi", () => {
    set({ data: undefined, isPending: true, error: null });
    const { rerender } = render(
      <InvoiceDetailDrawerById invoiceId="x" open onClose={vi.fn()} />,
    );
    expect(screen.getByTestId("shell")).toHaveTextContent("loading");
    set({ data: undefined, isPending: false, error: new Error("404") });
    rerender(<InvoiceDetailDrawerById invoiceId="x" open onClose={vi.fn()} />);
    expect(screen.getByTestId("shell")).toHaveTextContent(
      "Không tải được hóa đơn",
    );
  });
});
