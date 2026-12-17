import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { InvoiceRow } from "../domain/invoice.types";
import { InvoiceShapeDetailDrawer } from "./InvoiceShapeDetailDrawer";

const SAMPLE_INVOICE: InvoiceRow = {
  id: "inv-story-1",
  direction: "IN",
  invoiceNo: "0001234",
  serialNo: "C26TGA",
  invoiceDate: "2026-10-01",
  partner: "Công ty TNHH An Phát",
  taxCode: "0101010101",
  taxTab: "new",
  branchId: "b1",
  branchIds: ["b1"],
  branches: [{ id: "b1", code: "PQ", name: "Phổ Quang" }],
  preVat: 1_000_000,
  vat: 100_000,
  total: 1_100_000,
  paid: 0,
  posting: "UNPOSTED",
  note: "Hóa đơn mẫu",
  sellerName: "Công ty TNHH An Phát",
  sellerTaxCode: "0101010101",
  buyerName: "Công ty Greenway",
  providerCode: "MISA",
  lookupCode: "LOOK123",
  lookupUrl: "https://meinvoice.vn/tra-cuu",
};

const meta: Meta<typeof InvoiceShapeDetailDrawer> = {
  title: "Core/Invoices/InvoiceShapeDetailDrawer",
  component: InvoiceShapeDetailDrawer,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={new QueryClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
  args: {
    invoice: SAMPLE_INVOICE,
    open: true,
    onClose: () => undefined,
    branchOptions: [{ value: "b1", label: "Phổ Quang" }],
    canEdit: true,
    onSave: async () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceShapeDetailDrawer>;

export const ViewMode: Story = {
  args: { mode: "view" },
};

export const EditMode: Story = {
  args: { mode: "edit" },
};

export const NetoffTab: Story = {
  args: {
    initialTab: "netoff",
    netoffTab: { content: <p>Nội dung cấn trừ do module cấp</p> },
  },
};
