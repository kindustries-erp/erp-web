import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { V2MonthPicker } from "./V2MonthPicker";

const meta: Meta<typeof V2MonthPicker> = {
  title: "Components/Molecules/V2MonthPicker",
  component: V2MonthPicker,
  tags: ["autodocs"],
  args: { value: "2026-12", onValueChange: () => {} },
  decorators: [
    (Story) => (
      <div className="w-64 p-6">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof V2MonthPicker>;

const Demo = (props: React.ComponentProps<typeof V2MonthPicker>) => {
  const [value, setValue] = React.useState(props.value);
  return <V2MonthPicker {...props} value={value} onValueChange={setValue} />;
};

export const Default: Story = { render: (args) => <Demo {...args} /> };
export const Disabled: Story = { args: { disabled: true } };
