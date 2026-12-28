import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cashflowPartnerFlowFixture } from "@/v2/core/cashflow-vouchers";
import "../../cashflowManagement.locale";
import { cashflowManagementKeys } from "../../api/queries/cashflowManagementKeys";
import { CashflowPartnerDrawer } from "./CashflowPartnerDrawer";

const range = {
  from: "2026-12-01",
  to: "2026-12-26",
  compareFrom: "2026-11-01",
  compareTo: "2026-11-26",
};
const partner = cashflowPartnerFlowFixture.items[0];

/** Nạp sẵn chi tiết vào cache; bảng giao dịch gọi API nên để trống trong story. */
const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: Infinity } },
});
client.setQueryData(
  cashflowManagementKeys.partnerDetail(partner.partnerKey, range),
  { ...partner, accounts: [{ account: "0001", bank: "VCB", count: 6 }] },
);

const meta: Meta<typeof CashflowPartnerDrawer> = {
  title: "Modules/CashflowManagement/CashflowPartnerDrawer",
  component: CashflowPartnerDrawer,
  args: {
    partnerKey: partner.partnerKey,
    range,
    onClose: () => undefined,
    onOpenVoucher: () => undefined,
  },
  decorators: [
    (Story) => (
      <QueryClientProvider client={client}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;
export const Default: StoryObj<typeof CashflowPartnerDrawer> = {};
