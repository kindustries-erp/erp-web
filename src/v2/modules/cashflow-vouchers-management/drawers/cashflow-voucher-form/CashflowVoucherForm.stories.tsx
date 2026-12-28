import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  cashflowBranchFixture,
  withCashflowCache,
} from "../cashflow-management-drawer/cashflowManagementDrawer.fixtures";
import {
  emptyCashflowManualForm,
  patchCashflowManualForm,
} from "../cashflow-manual-drawer/CashflowManualDrawer.helper";
import { CashflowVoucherFormMain } from "./CashflowVoucherForm";
import { CashflowVoucherFormParty } from "./CashflowVoucherForm.party";

const slot = (text: string) => (
  <div className="rounded border border-border p-2 text-xs">{text}</div>
);

function TwoColumns({
  sourceType,
  locked,
}: {
  sourceType: "BANK" | "CASH";
  locked?: boolean;
}) {
  const [form, setForm] = useState(
    emptyCashflowManualForm("2026-12-10T10:30", "a1"),
  );
  const shared = {
    sourceType,
    form,
    locked,
    onChange: (patch: Partial<typeof form>) =>
      setForm((current) => patchCashflowManualForm(current, patch)),
  };
  return (
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <CashflowVoucherFormMain
        {...shared}
        accountOptions={[{ value: "a1", label: "Tài khoản mẫu" }]}
        branchOptions={cashflowBranchFixture}
        attachmentSlot={slot("Tệp đính kèm")}
      />
      <CashflowVoucherFormParty
        {...shared}
        qrSlot={sourceType === "BANK" && slot("Mã QR")}
      />
    </div>
  );
}

const meta: Meta<typeof TwoColumns> = {
  title: "V2/Modules/CashflowManagement/VoucherForm",
  component: TwoColumns,
  decorators: [withCashflowCache],
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof TwoColumns>;

export const Bank: Story = { args: { sourceType: "BANK" } };
export const Cash: Story = { args: { sourceType: "CASH" } };
export const Locked: Story = { args: { sourceType: "BANK", locked: true } };
