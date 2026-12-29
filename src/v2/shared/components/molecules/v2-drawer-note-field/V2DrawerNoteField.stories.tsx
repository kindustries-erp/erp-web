import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  V2DrawerNoteField,
  type V2DrawerNoteFieldProps,
} from "./V2DrawerNoteField";

function Controlled(args: V2DrawerNoteFieldProps) {
  const [value, setValue] = React.useState(args.value);
  return <V2DrawerNoteField {...args} value={value} onChange={setValue} />;
}

const meta: Meta<typeof V2DrawerNoteField> = {
  title: "V2/Molecules/V2DrawerNoteField",
  component: V2DrawerNoteField,
  tags: ["autodocs"],
  render: (args) => <Controlled {...args} />,
};

export default meta;
type Story = StoryObj<typeof V2DrawerNoteField>;

export const Empty: Story = { args: { value: "", "aria-label": "Ghi chú" } };
export const Long: Story = {
  args: {
    value: "Hàng giao hai đợt.\nĐợt sau ngày 28.\nGọi trước khi giao.",
    "aria-label": "Ghi chú",
  },
};
