import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ExportHistoryResponse } from "@/v2/core/export-jobs";
import { INVOICE_EXPORT_HISTORY_KEY } from "./InvoiceExportExcelDrawer.hook";
import { InvoiceExportExcelDrawer } from "./InvoiceExportExcelDrawer";

/** Nạp sẵn lịch sử xuất (trang 1, 10 dòng) để story không gọi API. Bấm Xuất sẽ gọi API thật. */
const seeded = () => {
  const client = new QueryClient();
  const history: ExportHistoryResponse = {
    items: [
      {
        jobId: "job-1",
        fileName: "hoa_don_mua_vao_2026-12.xlsx",
        status: "COMPLETED",
        current: 100,
        total: 100,
        message: "",
        createdAt: "2026-12-18T06:24:00.000Z",
        finishedAt: "2026-12-18T06:24:05.000Z",
        dateFrom: "2026-12-01",
        dateTo: "2026-12-31",
        canDownload: true,
      },
    ],
    total: 1,
    page: 1,
    pageSize: 10,
    totalPages: 1,
  };
  client.setQueryData([...INVOICE_EXPORT_HISTORY_KEY, 1, 10], history);
  return client;
};

const meta: Meta<typeof InvoiceExportExcelDrawer> = {
  title: "Modules/InvoicesFinance/InvoiceExportExcelDrawer",
  component: InvoiceExportExcelDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    onClose: () => undefined,
    baseQuery: { direction: "IN", search: "" },
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceExportExcelDrawer>;

export const Default: Story = {};

/** Tab Bán ra, bảng đang lọc theo từ khóa và khoảng ngày */
export const WithTableFilter: Story = {
  args: {
    baseQuery: {
      direction: "OUT",
      search: "VINFAST",
      date_from: "2026-12-01",
      date_to: "2026-12-18",
    },
  },
};
