import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  GarageCaseFlagField,
  type GarageCaseFlagFieldProps,
} from "./GarageCaseFlagField";

type DemoProps = Pick<GarageCaseFlagFieldProps, "hint" | "disabled">;

function Demo(props: DemoProps) {
  const [checked, setChecked] = React.useState(false);
  return (
    <div className="w-80">
      <GarageCaseFlagField
        {...props}
        label="Có VAT"
        checked={checked}
        onChange={setChecked}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseFlagField",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const Default: Story = { args: {} };

export const WithHint: Story = {
  args: { hint: "Đánh dấu phiếu cần xuất hóa đơn thuế." },
};

export const Disabled: Story = { args: { disabled: true } };
