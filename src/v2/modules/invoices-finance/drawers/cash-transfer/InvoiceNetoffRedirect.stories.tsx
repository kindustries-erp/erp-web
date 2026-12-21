import type { Meta, StoryObj } from "@storybook/react";
import type { InvoiceRow } from "@/v2/core/invoices";
import { InvoiceNetoffRedirect } from "./InvoiceNetoffRedirect";

const invoice: InvoiceRow = {
  id: "old",
  direction: "OUT",
  invoiceNo: "134",
  serialNo: "C26TGW",
  invoiceDate: "2026-12-01",
  partner: "Công ty A",
  taxCode: "0101",
  taxTab: "new",
  branchId: "",
  preVat: 1_071_347,
  vat: 85_708,
  total: 1_157_055,
  paid: 1_157_055,
  posting: "UNPOSTED",
  note: "",
};

const meta: Meta<typeof InvoiceNetoffRedirect> = {
  title: "Modules/InvoicesFinance/InvoiceNetoffRedirect",
  component: InvoiceNetoffRedirect,
  args: {
    canUpdate: true,
    items: [
      {
        id: "a1",
        targetId: "v1",
        code: "BNK-1",
        issueDate: "2026-12-02",
        partnerName: "Công ty A",
        totalAmount: 1_157_055,
        invoiceRemaining: 0,
        amount: 1_157_055,
        origin: "NATIVE",
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceNetoffRedirect>;

export const Replaced: Story = {
  args: {
    invoice: {
      ...invoice,
      taxInvoiceStatus: 4,
      relations: [{ role: "REPLACED_BY", id: "new", invoiceNo: "21" }],
    },
  },
};
export const MatchedAdjustment: Story = {
  args: {
    invoice: {
      ...invoice,
      taxInvoiceStatus: 3,
      relations: [
        { role: "ADJUSTS", id: "o", invoiceNo: "1827", matchId: "m" },
      ],
    },
  },
};
