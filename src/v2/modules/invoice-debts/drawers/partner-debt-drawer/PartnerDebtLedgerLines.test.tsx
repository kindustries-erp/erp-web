import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { invoiceDebtsV2Api } from "../../api/invoiceDebtsApi";
import { PartnerDebtLedgerLines } from "./PartnerDebtLedgerLines";

vi.mock("../../api/invoiceDebtsApi", () => ({
  invoiceDebtsV2Api: { ledgerLines: vi.fn() },
}));

const api = vi.mocked(invoiceDebtsV2Api);
const scope = {
  partnerKey: "0101",
  partnerType: "SUPPLIER" as const,
  invoiceFlag: "0" as const,
};
const pagination = {
  page: 1,
  pageSize: 20,
  total: 1,
  totalPages: 1,
  next: null,
  previous: null,
};
const line = {
  id: "l1",
  entryId: "e1",
  entryNo: null,
  entryDate: "2026-12-23",
  status: "PENDING",
  sourceType: "PURCHASE_ACCEPTANCE",
  sourceId: "s1",
  description: "Dịch vụ mua ngoài tháng 12",
  accountCode: "331010",
  invoiceFlag: 0,
  debit: 0,
  credit: 300000,
  branchId: "b1",
};

const renderLines = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <PartnerDebtLedgerLines scope={scope} />
    </QueryClientProvider>,
  );

describe("PartnerDebtLedgerLines", () => {
  beforeEach(() => vi.clearAllMocks());

  it("hiện dòng 331 không hóa đơn đang chờ duyệt", async () => {
    api.ledgerLines.mockResolvedValue({ items: [line], pagination });
    renderLines();
    expect(await screen.findByText("Dịch vụ mua ngoài tháng 12")).toBeTruthy();
    expect(screen.getByText("331010")).toBeTruthy();
    expect(screen.getByText("300.000")).toBeTruthy();
    expect(screen.getByText("Chờ duyệt")).toBeTruthy();
    expect(api.ledgerLines).toHaveBeenCalledWith(scope, 1, 20);
  });

  it("báo trống khi đối tác chưa có bút toán", async () => {
    api.ledgerLines.mockResolvedValue({
      items: [],
      pagination: { ...pagination, total: 0 },
    });
    renderLines();
    expect(
      await screen.findByText("Chưa có bút toán 131/331 nào cho đối tác này"),
    ).toBeTruthy();
  });

  it("báo lỗi khi không tải được", async () => {
    api.ledgerLines.mockRejectedValue(new Error("boom"));
    renderLines();
    expect(
      await screen.findByText(/Không tải được sổ chi tiết công nợ|boom/),
    ).toBeTruthy();
  });
});
