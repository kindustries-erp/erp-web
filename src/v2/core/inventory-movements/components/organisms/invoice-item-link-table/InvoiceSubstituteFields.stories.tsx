import type { Meta, StoryObj } from "@storybook/react";
import type { InvoiceOffsetCandidate } from "../../../domain/invoiceStock";
import { InvoiceSubstituteFields } from "./InvoiceSubstituteFields";

const candidate = {
  id: "rl-1",
  receiptId: "r-1",
  receiptNo: "PNK-20261224-001",
  receiptDate: "2026-12-24",
  supplierName: "Công ty phụ tùng A",
  branchName: "Phú Quốc",
  itemCode: "PT-001",
  unit: "Cái",
  qtyReceived: 4,
  unitCost: 100000,
  remainingQty: 4,
  maxOffsetQty: 4,
  sameSupplier: false,
} satisfies InvoiceOffsetCandidate;

const meta: Meta<typeof InvoiceSubstituteFields> = {
  title: "V2/core/inventory-movements/InvoiceSubstituteFields",
  component: InvoiceSubstituteFields,
  args: {
    lineQty: 5,
    onChange: () => undefined,
    value: { substitute: true, receiptLineId: "rl-1", qty: "4" },
    candidates: [candidate],
  },
};
export default meta;

type Story = StoryObj<typeof InvoiceSubstituteFields>;

export const OffsetPicked: Story = {};
export const SubstituteOnly: Story = {
  args: {
    candidates: undefined,
    value: { substitute: true, receiptLineId: "", qty: "" },
  },
};
export const Off: Story = {
  args: { value: { substitute: false, receiptLineId: "", qty: "" } },
};
