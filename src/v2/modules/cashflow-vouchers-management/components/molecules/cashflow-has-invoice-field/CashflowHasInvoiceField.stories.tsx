import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflowManagement.locale";
import { CashflowHasInvoiceField } from "./CashflowHasInvoiceField";

function FieldStory({ initial }: { initial: boolean | null }) {
  const [value, setValue] = React.useState(initial);
  return (
    <div className="w-72">
      <CashflowHasInvoiceField value={value} onChange={setValue} />
    </div>
  );
}

const meta: Meta<typeof FieldStory> = {
  title: "V2/Modules/CashflowManagement/HasInvoiceField",
  component: FieldStory,
};
export default meta;
type Story = StoryObj<typeof FieldStory>;

export const Unset: Story = { args: { initial: null } };
export const WithInvoice: Story = { args: { initial: true } };
export const WithoutInvoice: Story = { args: { initial: false } };
