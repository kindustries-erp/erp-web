import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PortalConfigDto } from "../../api/dtos/invoiceSync.dto";
import { INVOICE_PORTAL_CONFIG_QUERY_KEY } from "../../api/queries/useInvoicePortalQueries";
import { InvoiceSyncDrawerV2 } from "./InvoiceSyncDrawerV2";

/**
 * Nạp sẵn trạng thái Cổng Thuế để story không gọi API. Terminal SSE chỉ mở khi đã đăng nhập,
 * nên trong Storybook khung tiến độ trống; bấm Đồng bộ sẽ gọi API thật.
 */
const seeded = (config: PortalConfigDto) => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(INVOICE_PORTAL_CONFIG_QUERY_KEY, config);
  return client;
};

const withPortal =
  (config: PortalConfigDto) => (Story: React.ComponentType) => (
    <QueryClientProvider client={seeded(config)}>
      <Story />
    </QueryClientProvider>
  );

const meta: Meta<typeof InvoiceSyncDrawerV2> = {
  title: "Modules/InvoicesFinance/InvoiceSyncDrawerV2",
  component: InvoiceSyncDrawerV2,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    onClose: () => undefined,
    initialDirection: "IN",
    canEdit: true,
    onOpenLogin: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceSyncDrawerV2>;

/** Đã có phiên Cổng Thuế */
export const Configured: Story = {
  decorators: [
    withPortal({
      hasToken: true,
      hasCookies: true,
      username: "0318334886-003",
      hasPassword: true,
    }),
  ],
};

/** Chưa đăng nhập Cổng: hiện nút "Đăng nhập Cổng Thuế" */
export const NoCredential: Story = {
  decorators: [
    withPortal({
      hasToken: false,
      hasCookies: false,
      username: "",
      hasPassword: false,
    }),
  ],
};

/** Mở từ tab Bán ra */
export const SoldInvoices: Story = {
  args: { initialDirection: "OUT" },
  decorators: [
    withPortal({
      hasToken: true,
      hasCookies: true,
      username: "0318334886-003",
      hasPassword: true,
    }),
  ],
};
