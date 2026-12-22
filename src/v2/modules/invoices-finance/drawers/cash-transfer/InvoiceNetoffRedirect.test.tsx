import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { InvoiceRow } from "@/v2/core/invoices";
import { mockInvoice } from "@/v2/core/invoices/components/organisms/invoice-items-section/InvoiceItemsSection.mock";
import { invoiceNetoffApi } from "../../api/invoiceNetoffApi";
import { netoffTabFixture } from "../invoiceDrawerNetoffTab.fixtures";
import { InvoiceNetoffRedirect } from "./InvoiceNetoffRedirect";

const openDocument = vi.hoisted(() => vi.fn());
vi.mock("../panels/openInvoiceDocument", () => ({
  openInvoiceDocument: openDocument,
}));
vi.mock("../../api/invoiceNetoffApi", () => ({
  invoiceNetoffApi: { detail: vi.fn(), preview: vi.fn(), allocate: vi.fn() },
}));

const api = vi.mocked(invoiceNetoffApi);
const flow = {
  operation: "netoff.apply",
  dryRun: true,
  replayed: false,
  data: null,
  balances: [],
  issues: [],
};
const items = [
  {
    id: "a1",
    targetId: "v1",
    code: "BNK-1",
    issueDate: null,
    partnerName: null,
    totalAmount: 1_157_055,
    invoiceRemaining: 0,
    amount: 1_157_055,
    origin: "LEGACY",
  },
];
const replaced: InvoiceRow = {
  ...mockInvoice,
  taxInvoiceStatus: 4,
  relations: [{ role: "REPLACED_BY", id: "new", invoiceNo: "21" }],
};

const renderWith = (invoice: InvoiceRow, canUpdate = true) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <InvoiceNetoffRedirect
        invoice={invoice}
        items={items}
        canUpdate={canUpdate}
      />
    </QueryClientProvider>,
  );
const target = (remaining: number) => {
  const detail = netoffTabFixture().netoff.detail.data!;
  return { ...detail, source: { ...detail.source, remaining } };
};

describe("InvoiceNetoffRedirect", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.preview.mockResolvedValue(flow);
    api.allocate.mockResolvedValue({ ...flow, dryRun: false });
  });

  it("chuyển tiền: chạy thử rồi gỡ và cấn trong một lệnh", async () => {
    api.detail.mockResolvedValue(target(1_171_122));
    renderWith(replaced);
    fireEvent.click(
      screen.getByRole("button", { name: "Chuyển tiền sang HĐ 21" }),
    );
    const submit = await screen.findByRole("button", { name: "Chuyển tiền" });
    await waitFor(() => expect(submit).toBeEnabled());
    const command = {
      invoiceId: "new",
      lines: [{ targetId: "v1", amount: 1_157_055 }],
      reversalIds: ["a1"],
    };
    expect(api.preview).toHaveBeenCalledWith(command);
    expect(api.allocate).not.toHaveBeenCalled();
    fireEvent.click(submit);
    await waitFor(() => expect(api.allocate).toHaveBeenCalledWith(command));
    await waitFor(() =>
      expect(screen.queryByRole("button", { name: "Chuyển tiền" })).toBeNull(),
    );
  });

  it("HĐ thay thế nhỏ hơn: nói rõ phần trả về dòng tiền", async () => {
    api.detail.mockResolvedValue(target(1_000_000));
    renderWith(replaced);
    fireEvent.click(screen.getByRole("button", { name: /Chuyển tiền sang/ }));
    expect(await screen.findByText("Trả về dòng tiền")).toBeInTheDocument();
    expect(screen.getByText(/^157\.055/)).toBeInTheDocument();
  });

  it("HĐ thay thế đã đủ tiền thì không cho chuyển", async () => {
    api.detail.mockResolvedValue(target(0));
    renderWith(replaced);
    fireEvent.click(screen.getByRole("button", { name: /Chuyển tiền sang/ }));
    expect(await screen.findByText(/không còn số phải cấn/)).toBeVisible();
    expect(screen.getByRole("button", { name: "Chuyển tiền" })).toBeDisabled();
    expect(api.preview).not.toHaveBeenCalled();
  });

  it("không có quyền thì chỉ mở được HĐ thay thế", () => {
    renderWith(replaced, false);
    expect(screen.queryByRole("button", { name: /Chuyển tiền/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Mở HĐ thay thế 21" }));
    expect(openDocument).toHaveBeenCalledWith("new");
  });

  it("HĐ điều chỉnh đã ghép dẫn sang HĐ gốc; HĐ thường không hiện gì", () => {
    const { unmount } = renderWith({
      ...mockInvoice,
      relations: [
        { role: "ADJUSTS", id: "o", invoiceNo: "1827", matchId: "m" },
      ],
    });
    fireEvent.click(screen.getByRole("button", { name: "Mở HĐ gốc 1827" }));
    expect(openDocument).toHaveBeenCalledWith("o");
    unmount();
    const { container } = renderWith(mockInvoice);
    expect(container).toBeEmptyDOMElement();
  });
});
