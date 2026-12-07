import type { Meta, StoryObj } from "@storybook/react";
import { CareStoryProvider } from "../../../test/CareStoryProvider";
import { CareSettingsPanel } from "./CareSettingsPanel";

const meta: Meta<typeof CareSettingsPanel> = {
  title: "Core/CustomerCareGarage/CareSettingsPanel",
  component: CareSettingsPanel,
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
type Story = StoryObj<typeof CareSettingsPanel>;

/** Tab Cài đặt: hai chiến dịch GĐ1, kết nối Zalo, ghi chú chiến dịch GĐ2. */
export const Default: Story = {};
