import type { Meta, StoryObj } from "@storybook/react";
import { PartnerDebtMembers } from "./PartnerDebtMembers";

const meta: Meta<typeof PartnerDebtMembers> = {
  title: "Modules/InvoiceDebts/PartnerDebtMembers",
  component: PartnerDebtMembers,
  args: {
    members: [
      {
        id: "0304016516",
        taxCode: "0304016516",
        partnerName: "Công ty Cổ phần Dịch vụ A",
        ledgerBalance: 99_339_060,
        balanceAmount: 511_506_672,
      },
      {
        id: "PARTNER:p-2",
        taxCode: null,
        partnerName: "Anh A (khách lẻ)",
        ledgerBalance: 28_405_953,
        balanceAmount: 0,
      },
    ],
  },
};
export default meta;

export const Default: StoryObj<typeof PartnerDebtMembers> = {};
