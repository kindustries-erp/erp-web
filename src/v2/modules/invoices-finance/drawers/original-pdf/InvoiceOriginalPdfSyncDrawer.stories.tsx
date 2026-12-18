import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PortalConfigDto } from "../../api/dtos/invoiceSync.dto";
import { INVOICE_PORTAL_CONFIG_QUERY_KEY } from "../../api/queries/useInvoicePortalQueries";
import { InvoiceOriginalPdfSyncDrawer } from "./InvoiceOriginalPdfSyncDrawer";

/** Nạp sẵn tài khoản Cổng để MST tự điền. Bấm Bắt đầu sẽ gọi API thật. */
const seeded = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  const config: PortalConfigDto = {
    hasToken: true,
    hasCookies: true,
    username: "0318334886-003",
    hasPassword: true,
  };
  client.setQueryData(INVOICE_PORTAL_CONFIG_QUERY_KEY, config);
  return client;
};

const meta: Meta<typeof InvoiceOriginalPdfSyncDrawer> = {
  title: "Modules/InvoicesFinance/InvoiceOriginalPdfSyncDrawer",
  component: InvoiceOriginalPdfSyncDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { open: true, onClose: () => undefined, initialDirection: "IN" },
};

export default meta;
type Story = StoryObj<typeof InvoiceOriginalPdfSyncDrawer>;

export const PurchaseInvoices: Story = {};

export const SoldInvoices: Story = { args: { initialDirection: "OUT" } };
