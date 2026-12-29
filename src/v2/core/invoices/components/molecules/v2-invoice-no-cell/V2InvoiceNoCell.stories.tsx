import type { Meta, StoryObj } from "@storybook/react";
import { V2InvoiceNoCell } from "./V2InvoiceNoCell";

const meta: Meta<typeof V2InvoiceNoCell> = {
  title: "Core/Invoices/V2InvoiceNoCell",
  component: V2InvoiceNoCell,
  args: {
    onOpen: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof V2InvoiceNoCell>;

export const Default: Story = {
  args: {
    invoice: {
      id: "inv-1",
      invoiceNo: "0001234",
      serialNo: "C26TGA",
    },
  },
};

export const WithoutSerial: Story = {
  args: { ...Default.args, showSerial: false },
};

export const AdjustedInvoice: Story = {
  args: {
    invoice: {
      id: "inv-2",
      invoiceNo: "0001235",
      serialNo: "C26TGA",
      taxInvoiceStatus: 3,
      relations: [{ role: "ADJUSTS", id: "inv-1", invoiceNo: "0001200" }],
    },
  },
};

export const UnknownOriginal: Story = {
  args: {
    invoice: {
      id: "inv-4",
      invoiceNo: "0001236",
      serialNo: "C26TGA",
      taxInvoiceStatus: 2,
    },
  },
};

export const Empty: Story = {
  args: {
    invoice: {
      id: "inv-3",
      invoiceNo: "",
      serialNo: "",
    },
  },
};
