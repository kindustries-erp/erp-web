import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { invoiceDebtsKeys } from "../../../api/queries/invoiceDebtsKeys";
import { PendingInvoicePanel } from "./PendingInvoicePanel";

const row = (id: string, partnerName: string, balance: number) => ({
  id,
  partnerId: id,
  taxCode: "0101234567",
  partnerName,
  branchId: "b1",
  branchCode: "PQ",
  branchName: "Phổ Quang",
  balance,
  pendingBalance: balance,
  firstEntryDate: "2026-12-25",
  lastEntryDate: "2026-12-25",
});

/** Nạp sẵn dữ liệu vào cache để story không gọi API. */
const seededClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  const items = [
    row("p1", "Công ty Phụ tùng Mẫu", 3_000_000),
    row("p2", "Công ty Sơn Mẫu", -30_000),
  ];
  client.setQueryData(
    invoiceDebtsKeys.pendingInvoices("SUPPLIER", {
      page: 1,
      pageSize: 20,
      search: "",
    }),
    {
      items,
      pagination: { page: 1, pageSize: 20, total: 2, totalPages: 1 },
      extraData: {
        accountId: "a335",
        totalBalance: 2_970_000,
        totalPendingBalance: 2_970_000,
      },
    },
  );
  return client;
};

const meta: Meta<typeof PendingInvoicePanel> = {
  title: "Modules/InvoiceDebts/PendingInvoicePanel",
  component: PendingInvoicePanel,
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient()}>
        <div className="h-[520px]">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};
export default meta;

export const Default: StoryObj<typeof PendingInvoicePanel> = {};
