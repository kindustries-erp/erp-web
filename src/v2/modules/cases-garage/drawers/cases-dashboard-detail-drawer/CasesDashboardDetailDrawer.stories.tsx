import type { Meta, StoryObj } from "@storybook/react";
import { CasesDashboardDetailDrawer } from "./CasesDashboardDetailDrawer";

const meta: Meta<typeof CasesDashboardDetailDrawer> = {
  title: "V2/Modules/CasesGarage/Drawers/CasesDashboardDetailDrawer",
  component: CasesDashboardDetailDrawer,
};

export default meta;
type Story = StoryObj<typeof CasesDashboardDetailDrawer>;

export const Default: Story = {
  args: {
    open: true,
    loading: false,
    drilldown: {
      label: "Xe Tháng này",
      date_from: "2026-12-01",
      date_to: "2026-12-31",
    },
    items: [
      {
        vehicleKey: "51A12345",
        licensePlate: "51A12345",
        customerName: "Nguyễn Văn A",
        caseCount: 2,
        caseCodes: ["PH-001", "PH-002"],
        amount: 34129114,
        latestAt: null,
        cases: [],
      },
    ],
    onClose: () => {},
    onFilterChange: () => {},
    onPageChange: () => {},
  },
};
