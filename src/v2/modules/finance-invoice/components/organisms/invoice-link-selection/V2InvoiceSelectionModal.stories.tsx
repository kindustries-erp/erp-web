import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type {
  InvoiceLinkDto,
  LinkPageDto,
} from "@/v2/modules/finance-invoice/api/linkSources/linkSourceDto";
import { V2InvoiceSelectionModal } from "./V2InvoiceSelectionModal";

const invoice = (
  id: string,
  invoiceNo: string,
  direction: "IN" | "OUT",
  partnerName: string,
  totalAmount: number,
): InvoiceLinkDto => ({
  id,
  direction,
  invoiceNo,
  serialNo: direction === "IN" ? "C26TGA" : "C26TAA",
  invoiceDate: "2026-12-01",
  partnerName,
  totalAmount,
});

/** Nạp sẵn trang đầu (20 dòng, không tìm kiếm) để story không gọi API. */
const seeded = () => {
  const client = new QueryClient();
  const page: LinkPageDto<InvoiceLinkDto> = {
    items: [
      invoice("a", "0002224", "OUT", "Công ty Bảo hiểm A", 12_100_000),
      invoice("b", "0002225", "OUT", "Anh Minh", 3_300_000),
      invoice("c", "0000871", "IN", "NCC Phụ tùng", 5_500_000),
    ],
    total: 3,
    page: 1,
    pageSize: 20,
    totalPages: 1,
  };
  client.setQueryData(
    [
      "finance-invoices",
      "link-sources",
      "invoices",
      { page: 1, pageSize: 20, search: "" },
    ],
    page,
  );
  return client;
};

const meta: Meta<typeof V2InvoiceSelectionModal> = {
  title: "Modules/FinanceInvoice/V2InvoiceSelectionModal",
  component: V2InvoiceSelectionModal,
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    open: true,
    onClose: () => undefined,
    onSelect: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof V2InvoiceSelectionModal>;

export const Default: Story = {};

/** Hóa đơn đã gắn được đánh dấu và không chọn lại được. */
export const WithLinked: Story = { args: { existingInvoiceIds: ["a"] } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
