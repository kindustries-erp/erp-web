import type { Meta, StoryObj } from "@storybook/react";
import { GarageCaseEinvoiceCell } from "./GarageCaseEinvoiceCell";

const meta: Meta<typeof GarageCaseEinvoiceCell> = {
  title: "Core/CasesGarage/GarageCaseEinvoiceCell",
  component: GarageCaseEinvoiceCell,
};

export default meta;

type Story = StoryObj<typeof GarageCaseEinvoiceCell>;

const url = "https://vinvoice.viettel.vn/";

export const Empty: Story = { args: { item: { einvoices: [] } } };

export const DraftAndIssued: Story = {
  args: {
    item: {
      einvoices: [
        { buyerRole: "CUSTOMER", status: "SENT", invoiceNo: null, url },
        {
          buyerRole: "INSURER",
          status: "ISSUED",
          invoiceNo: "C26TWK15",
          url,
        },
      ],
    },
  },
};
