import type { Meta, StoryObj } from "@storybook/react";
import type { ExportHistoryResponse } from "@/v2/core/export-jobs";
import { garageCashflowExportHistoryKey } from "../../api/garageCashflowExportApi";
import { withSeededQueries } from "../../test/garageCashflow.story";
import { GarageCashflowExportDrawer } from "./GarageCashflowExportDrawer";

const history: ExportHistoryResponse = {
  items: [
    {
      jobId: "job-1",
      fileName: "Thu_chi_garage_2026-12-04.xlsx",
      status: "COMPLETED",
      current: 100,
      total: 100,
      message: "",
      createdAt: "2026-12-04T08:00:00.000Z",
      finishedAt: "2026-12-04T08:00:02.000Z",
      canDownload: true,
    },
  ],
  total: 1,
  page: 1,
  pageSize: 10,
  totalPages: 1,
};

/** Nạp sẵn lịch sử (trang 1, 10 dòng); bấm Xuất sẽ gọi API thật. */
const meta: Meta<typeof GarageCashflowExportDrawer> = {
  title: "Modules/GarageCashflow/GarageCashflowExportDrawer",
  component: GarageCashflowExportDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    withSeededQueries((client) =>
      client.setQueryData([...garageCashflowExportHistoryKey, 1, 10], history),
    ),
  ],
  args: {
    onClose: () => undefined,
    filter: {},
    scopeLabel: "Phiếu thu chi",
    tableQuery: null,
  },
};

export default meta;
type Story = StoryObj<typeof GarageCashflowExportDrawer>;

export const Default: Story = {};

export const Forecast: Story = {
  args: { filter: { status: "EXPECTED" }, scopeLabel: "Dự thu chi" },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
