import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { FuelLevelPicker } from "./FuelLevelPicker";

const meta: Meta<typeof FuelLevelPicker> = {
  title: "V2/Core/VehicleReceptions/FuelLevelPicker",
  component: FuelLevelPicker,
  args: { label: "Nhiên liệu", value: 2 },
};
export default meta;
type Story = StoryObj<typeof FuelLevelPicker>;

const Controlled = (args: React.ComponentProps<typeof FuelLevelPicker>) => {
  const [v, setV] = React.useState<number | null>(args.value);
  return <FuelLevelPicker {...args} value={v} onChange={setV} />;
};

export const Default: Story = { render: (args) => <Controlled {...args} /> };
export const Disabled: Story = { args: { disabled: true } };
