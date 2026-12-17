import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import {
  createGarageVoucherDraft,
  type GarageCaseVoucherDraft,
} from "@/v2/core/cases-garage";
import "../../garageCashflow.locale";
import { garageCashflowKeys } from "../../api/queries/garageCashflowKeys";
import { GarageCashflowPartnerField } from "./GarageCashflowPartnerField";

const partners = [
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
];

/** Nạp sẵn gợi ý (ô trống) để story không gọi API danh bạ. */
const seeded = () => {
  const client = new QueryClient();
  client.setQueryData(garageCashflowKeys.partners(""), partners);
  return client;
};

const Stateful = ({ voucherType }: { voucherType: "RECEIPT" | "PAYMENT" }) => {
  const [draft, setDraft] = React.useState<GarageCaseVoucherDraft>(() =>
    createGarageVoucherDraft({ caseCode: "" }, voucherType),
  );
  return (
    <div className="max-w-md">
      <GarageCashflowPartnerField draft={draft} onDraftChange={setDraft} />
    </div>
  );
};

const meta: Meta<typeof Stateful> = {
  title: "Modules/CashflowVouchersGarage/GarageCashflowPartnerField",
  component: Stateful,
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: { voucherType: "PAYMENT" },
};

export default meta;
type Story = StoryObj<typeof Stateful>;

export const Payment: Story = {};

export const Receipt: Story = { args: { voucherType: "RECEIPT" } };

export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
