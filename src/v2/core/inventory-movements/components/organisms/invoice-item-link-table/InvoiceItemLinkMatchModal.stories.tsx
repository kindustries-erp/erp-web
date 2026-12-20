import type { Meta, StoryObj } from "@storybook/react";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";
import { InvoiceItemLinkMatchModal } from "./InvoiceItemLinkMatchModal";

const row: InvoiceItemLinkRow = {
  id: "line-1",
  invoiceId: "inv-1",
  invoiceNo: "0001234",
  serialNo: "K26TAA",
  invoiceDate: "2026-12-20",
  direction: "IN",
  partnerName: "Công ty phụ tùng A",
  lineNo: 1,
  description: "Má phanh trước Vios 2020",
  sourceItemCode: "PT-CHUNG",
  unit: "Bộ",
  qty: 4,
  unitPrice: 250000,
  status: "PENDING",
  itemCode: null,
  itemName: null,
  matchedBy: null,
  note: null,
};

const meta: Meta<typeof InvoiceItemLinkMatchModal> = {
  title: "V2/core/inventory-movements/InvoiceItemLinkMatchModal",
  component: InvoiceItemLinkMatchModal,
  args: { row, onClose: () => undefined, onSubmit: () => undefined },
};
export default meta;

type Story = StoryObj<typeof InvoiceItemLinkMatchModal>;

export const Pending: Story = {};
export const AlreadyMatched: Story = {
  args: {
    row: {
      ...row,
      status: "POSTED",
      itemCode: "PT-001",
      itemName: "Má phanh trước",
      matchedBy: "MANUAL",
    },
  },
};
export const Saving: Story = { args: { saving: true } };
