import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ExportHistoryResponse } from "@/v2/core/export-jobs";
import { periodReportHistoryKey } from "./GaragePeriodReportDrawer.hook";
import { GarageExportDrawer } from "./GarageExportDrawer";

const seeded = () => {
  const client = new QueryClient();
  const history: ExportHistoryResponse = {
    items: [
      {
        jobId: "job-1",
        fileName: "Bao_cao_Garage_2026-12.xlsx",
        status: "COMPLETED",
        current: 100,
        total: 100,
        message: "",
        createdAt: "2026-12-15T08:00:00.000Z",
        finishedAt: "2026-12-15T08:00:01.000Z",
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
  client.setQueryData([...periodReportHistoryKey, 1, 10], history);
  return client;
};

const meta: Meta<typeof GarageExportDrawer> = {
  title: "Modules/CasesGarage/GarageExportDrawer",
  component: GarageExportDrawer,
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
type Story = StoryObj<typeof GarageExportDrawer>;

export const Default: Story = {
  args: { defaultKind: "period" },
};

export const CasesList: Story = {
  args: { defaultKind: "cases" },
};

export const ProfitReport: Story = {
  args: { defaultKind: "profit" },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
