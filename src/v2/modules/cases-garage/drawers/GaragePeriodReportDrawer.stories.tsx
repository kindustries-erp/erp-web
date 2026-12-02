import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ExportHistoryResponse } from "@/v2/core/export-jobs";
import { periodReportHistoryKey } from "./GaragePeriodReportDrawer.hook";
import { GaragePeriodReportDrawer } from "./GaragePeriodReportDrawer";

/** Nạp sẵn lịch sử xuất (trang 1, 10 dòng) để story không gọi API. Bấm Xuất sẽ gọi API thật. */
const seeded = () => {
  const client = new QueryClient();
  const history: ExportHistoryResponse = {
    items: [
      {
        jobId: "job-1",
        fileName: "Bao_cao_Garage_2026-11.xlsx",
        status: "COMPLETED",
        current: 100,
        total: 100,
        message: "",
        createdAt: "2026-12-02T08:00:00.000Z",
        finishedAt: "2026-12-02T08:00:01.000Z",
        dateFrom: "2026-11-01",
        dateTo: "2026-11-30",
        canDownload: true,
      },
    ],
    total: 1,
    page: 1,
    pageSize: 10,
    totalPages: 1,
  };
  client.setQueryData([...periodReportHistoryKey, 1, 10], history);
  return client;
};

const meta: Meta<typeof GaragePeriodReportDrawer> = {
  title: "Modules/CasesGarage/GaragePeriodReportDrawer",
  component: GaragePeriodReportDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { onClose: () => undefined },
};

export default meta;
type Story = StoryObj<typeof GaragePeriodReportDrawer>;

export const Default: Story = {};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
