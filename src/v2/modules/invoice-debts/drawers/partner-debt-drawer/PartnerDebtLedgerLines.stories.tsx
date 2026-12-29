import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { invoiceDebtsKeys } from "../../api/queries/invoiceDebtsKeys";
import { PartnerDebtLedgerLines } from "./PartnerDebtLedgerLines";

const scope = {
  partnerKey: "0101234567",
  partnerType: "SUPPLIER" as const,
  invoiceFlag: "" as const,
};

const lines = {
  items: [
    {
      id: "l2",
      entryId: "e2",
      entryNo: "BT-000218",
      entryDate: "2026-12-23",
      status: "PENDING",
      sourceType: "PURCHASE_ACCEPTANCE",
      sourceId: "s2",
      description: "Nhận hàng dùng ngay, dịch vụ mua ngoài",
      accountCode: "331010",
      invoiceFlag: 0,
      debit: 0,
      credit: 300_000,
      branchId: "b1",
    },
    {
      id: "l1",
      entryId: "e1",
      entryNo: "BT-000174",
      entryDate: "2026-12-10",
      status: "POSTED",
      sourceType: "INVOICE",
      sourceId: "s1",
      description: "Hóa đơn mua vào C26TAA - 000174",
      accountCode: "331011",
      invoiceFlag: 1,
      debit: 0,
      credit: 18_069_788,
      branchId: "b1",
    },
  ],
  pagination: {
    page: 1,
    pageSize: 20,
    total: 2,
    totalPages: 1,
    next: null,
    previous: null,
  },
};

/** Nạp sẵn dữ liệu vào cache để story không gọi API. */
const seededClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(invoiceDebtsKeys.ledger(scope, 1, 20), lines);
  return client;
};

const meta: Meta<typeof PartnerDebtLedgerLines> = {
  title: "Modules/InvoiceDebts/PartnerDebtLedgerLines",
  component: PartnerDebtLedgerLines,
  args: { scope },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

export const Default: StoryObj<typeof PartnerDebtLedgerLines> = {};
