import type { Meta, StoryObj } from "@storybook/react";
import { V2UniversalSearchGroupHeader } from "./V2UniversalSearchGroupHeader";

const meta: Meta<typeof V2UniversalSearchGroupHeader> = {
  title: "Components/Organisms/V2UniversalSearchGroupHeader",
  component: V2UniversalSearchGroupHeader,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="w-[520px]">
        <Story />
      </div>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof V2UniversalSearchGroupHeader>;

export const OpenTabs: Story = {
  args: {
    section: "open-tab",
  },
};

export const Menu: Story = {
  args: {
    section: "menu",
  },
};
