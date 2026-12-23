import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../cashflow-vouchers.locale";
import type { CashflowInvoiceStatus } from "../../../domain/value-objects/cashflowInvoiceStatus";
import { CashflowInvoiceStatusField } from "./CashflowInvoiceStatusField";

function FieldStory({ initial }: { initial: CashflowInvoiceStatus | null }) {
  const [value, setValue] = React.useState(initial);
  return (
    <div className="w-72">
      <CashflowInvoiceStatusField value={value} onChange={setValue} />
    </div>
  );
}

const meta: Meta<typeof FieldStory> = {
  title: "V2/Modules/CashflowManagement/InvoiceStatusField",
  component: FieldStory,
};
export default meta;
type Story = StoryObj<typeof FieldStory>;

export const Unset: Story = { args: { initial: null } };
export const WithInvoice: Story = { args: { initial: "HAS" } };
export const WithoutInvoice: Story = { args: { initial: "NONE" } };
export const Pending: Story = { args: { initial: "PENDING" } };
