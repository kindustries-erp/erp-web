import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CasesDashboardPeriodReportButton } from "./CasesDashboardPeriodReportButton";

/** Nút ở tab Tổng quan; bấm mở drawer báo cáo kỳ (xem story GaragePeriodReportDrawer). */
const meta: Meta<typeof CasesDashboardPeriodReportButton> = {
  title: "Modules/CasesGarage/CasesDashboardPeriodReportButton",
  component: CasesDashboardPeriodReportButton,
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof CasesDashboardPeriodReportButton>;

export const Default: Story = {};

/** Mobile chỉ còn icon, tên nút nằm ở `aria-label`. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
