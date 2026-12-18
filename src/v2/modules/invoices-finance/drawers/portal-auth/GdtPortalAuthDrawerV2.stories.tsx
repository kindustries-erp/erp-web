import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type {
  PortalCaptchaDto,
  PortalConfigDto,
} from "../../api/dtos/invoiceSync.dto";
import { INVOICE_PORTAL_CONFIG_QUERY_KEY } from "../../api/queries/useInvoicePortalQueries";
import { GdtPortalAuthDrawerV2 } from "./GdtPortalAuthDrawerV2";

const CAPTCHA_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="50"><text x="20" y="34" font-size="26">A7k9Q</text></svg>';

/** Nạp sẵn cấu hình Cổng và captcha để story không gọi API. Bấm Đăng nhập sẽ gọi API thật. */
const seeded = (config: PortalConfigDto) => () => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity, retry: false } },
  });
  client.setQueryData(INVOICE_PORTAL_CONFIG_QUERY_KEY, config);
  const captcha: PortalCaptchaDto = { content: CAPTCHA_SVG, key: "demo" };
  client.setQueryData(["invoice-portal", "captcha"], captcha);
  return client;
};

const withClient =
  (config: PortalConfigDto) => (Story: React.ComponentType) => (
    <QueryClientProvider client={seeded(config)()}>
      <Story />
    </QueryClientProvider>
  );

const meta: Meta<typeof GdtPortalAuthDrawerV2> = {
  title: "Modules/InvoicesFinance/GdtPortalAuthDrawerV2",
  component: GdtPortalAuthDrawerV2,
  parameters: { layout: "fullscreen" },
  args: { open: true, onClose: () => undefined },
};

export default meta;
type Story = StoryObj<typeof GdtPortalAuthDrawerV2>;

/** Chưa có phiên Cổng Thuế */
export const NoSession: Story = {
  decorators: [
    withClient({
      hasToken: false,
      hasCookies: false,
      username: "",
      hasPassword: false,
    }),
  ],
};

/** Đã lưu tài khoản và mật khẩu: mật khẩu được để trống */
export const SavedAccount: Story = {
  decorators: [
    withClient({
      hasToken: true,
      hasCookies: true,
      username: "0318334886-003",
      hasPassword: true,
    }),
  ],
};
