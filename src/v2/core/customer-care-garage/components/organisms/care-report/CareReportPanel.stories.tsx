import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { CareReportPanel } from "./CareReportPanel";

const meta: Meta<typeof CareReportPanel> = {
  title: "Core/CustomerCareGarage/CareReportPanel",
  component: CareReportPanel,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <CareStoryProvider>
        <Story />
      </CareStoryProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof CareReportPanel>;

/** Báo cáo tháng hiện tại từ dữ liệu mẫu. */
export const CurrentMonth: Story = {};
