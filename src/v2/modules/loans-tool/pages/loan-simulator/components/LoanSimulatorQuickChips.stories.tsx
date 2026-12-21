import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  AMOUNT_QUICK_CHIPS,
  LoanSimulatorQuickChips,
  TENOR_QUICK_CHIPS,
  type QuickChipOption,
} from "./LoanSimulatorQuickChips";

const meta: Meta<typeof LoanSimulatorQuickChips> = {
  title: "Modules/Loans/LoanSimulatorQuickChips",
  component: LoanSimulatorQuickChips,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof LoanSimulatorQuickChips>;

const ControlledChips = ({
  options,
  initial,
}: {
  options: QuickChipOption[];
  initial: number;
}) => {
  const [val, setVal] = React.useState(initial);
  return (
    <LoanSimulatorQuickChips
      options={options}
      currentValue={val}
      onSelect={setVal}
    />
  );
};

export const Amounts: Story = {
  render: () => (
    <ControlledChips options={AMOUNT_QUICK_CHIPS} initial={500_000_000} />
  ),
};

export const Tenors: Story = {
  render: () => <ControlledChips options={TENOR_QUICK_CHIPS} initial={36} />,
};
