import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";

import "../../../cashflow-vouchers.locale";
import type { CashflowPartnerSuggestion } from "../../../domain/types/cashflowVoucher.types";
import { CashflowPartnerAutocomplete } from "./CashflowPartnerAutocomplete";
import type { CashflowPartnerAutocompleteProps } from "./CashflowPartnerAutocomplete.type";

const partners: CashflowPartnerSuggestion[] = [
  {
    id: "p-1",
    name: "Công ty Phụ tùng An Phát",
    payerType: null,
    bankBin: "970436",
    bankCode: "VCB",
    accountNumber: "0011002233",
    accountName: "CONG TY PHU TUNG AN PHAT",
    useCount: 12,
    lastUsedAt: "2026-12-01T00:00:00Z",
  },
  {
    id: "p-2",
    name: "Nguyễn Văn A",
    payerType: "KH",
    bankBin: null,
    bankCode: null,
    accountNumber: null,
    accountName: null,
    useCount: 3,
    lastUsedAt: null,
  },
];

/** Giữ chữ đang gõ để thử gợi ý và chọn trong Storybook. */
const Stateful = (args: CashflowPartnerAutocompleteProps) => {
  const [value, setValue] = React.useState(args.value);
  return (
    <div className="max-w-md">
      <CashflowPartnerAutocomplete
        {...args}
        value={value}
        onChange={setValue}
        onSelect={(p) => setValue(p.name)}
      />
    </div>
  );
};

const meta: Meta<typeof CashflowPartnerAutocomplete> = {
  title: "Core/CashflowVouchers/CashflowPartnerAutocomplete",
  component: CashflowPartnerAutocomplete,
  render: (args) => <Stateful {...args} />,
  args: {
    value: "",
    partners,
    onChange: () => undefined,
    onSelect: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof CashflowPartnerAutocomplete>;

export const Default: Story = {};

export const Loading: Story = { args: { partners: [], loading: true } };

export const Invalid: Story = { args: { value: "Tên quá dài", invalid: true } };

export const Disabled: Story = {
  args: { value: "Nguyễn Văn A", disabled: true },
};

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
