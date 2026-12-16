import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseEntryLineDiscountCell } from "./GarageCaseEntryLineDiscountCell";

function Demo({
  mode = "rate",
  editing = true,
}: {
  mode?: "rate" | "amount";
  editing?: boolean;
}) {
  const [amount, setAmount] = React.useState<number | null>(100_000);
  return (
    <div className="max-w-xs">
      <GarageCaseEntryLineDiscountCell
        mode={mode}
        label={mode === "rate" ? "CK (%)" : "Chiết khấu"}
        base={1_000_000}
        amount={amount}
        editing={editing}
        onChange={setAmount}
      />
    </div>
  );
}

const meta: Meta<typeof Demo> = {
  title: "Core/CasesGarage/GarageCaseEntryLineDiscountCell",
  component: Demo,
};

export default meta;

type Story = StoryObj<typeof Demo>;

export const RateEditing: Story = { args: { mode: "rate", editing: true } };

export const AmountEditing: Story = {
  args: { mode: "amount", editing: true },
};

export const ViewOnly: Story = { args: { mode: "rate", editing: false } };
