import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";

import { V2MoneyInput, type V2MoneyInputProps } from "./V2MoneyInput";

function MoneyInputDemo(props: Partial<V2MoneyInputProps>) {
  const [value, setValue] = useState<number | null>(15000000);
  return <V2MoneyInput {...props} value={value} onValueChange={setValue} />;
}

const meta: Meta<typeof V2MoneyInput> = {
  title: "Components/Molecules/V2MoneyInput",
  component: V2MoneyInput,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof V2MoneyInput>;

/** Gõ số tiền: bên dưới hiện số tiền bằng chữ theo locale. */
export const Default: Story = {
  render: (args) => <MoneyInputDemo {...args} />,
};

/** Ẩn dòng bằng chữ. */
export const HideWords: Story = {
  render: (args) => <MoneyInputDemo {...args} hideWords />,
};
