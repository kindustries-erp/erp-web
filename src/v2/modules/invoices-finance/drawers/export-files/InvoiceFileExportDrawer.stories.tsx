import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { InvoiceFileExportDrawer } from "./InvoiceFileExportDrawer";

/** Phần đếm trước cần API nên ở đây báo lỗi; các trạng thái của nó xem `InvoiceFileExportPreview`. */
const meta: Meta<typeof InvoiceFileExportDrawer> = {
  title: "Modules/InvoicesFinance/InvoiceFileExportDrawer",
  component: InvoiceFileExportDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { onClose: () => undefined, direction: "IN", selectedIds: [] },
};

export default meta;
type Story = StoryObj<typeof InvoiceFileExportDrawer>;

/** Không chọn dòng: chỉ xuất theo kỳ */
export const ByPeriod: Story = {};

/** Đang chọn 2 hóa đơn trên bảng */
export const Selected: Story = { args: { selectedIds: ["id-1", "id-2"] } };
