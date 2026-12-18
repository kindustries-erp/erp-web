import type { Meta, StoryObj } from "@storybook/react";
import { InvoiceOriginalPdfSection } from "./InvoiceOriginalPdfSection";

const meta: Meta<typeof InvoiceOriginalPdfSection> = {
  title: "Core/Invoices/InvoiceOriginalPdfSection",
  component: InvoiceOriginalPdfSection,
  args: {
    canEdit: true,
    onDownload: () => undefined,
    onUpload: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof InvoiceOriginalPdfSection>;

export const NoPdf: Story = {
  args: {
    state: {},
    lookup: {
      providerCode: "MISA",
      providerName: "MISA meInvoice",
      msttcgp: "0101243150",
      lookupCode: "B1HEIRR8RGT",
      lookupUrl: "https://www.meinvoice.vn/tra-cuu",
      hints: [],
    },
  },
};

export const Failed: Story = {
  args: {
    state: {
      pdfSource: "failed",
      pdfError: "Thiếu mã số bí mật tra cứu Viettel trong XML",
    },
    lookup: null,
  },
};

export const ProviderOriginal: Story = {
  args: {
    state: { pdfSource: "provider_original", pdfFileKey: "invoices/pdf/1.pdf" },
  },
};

export const ReadOnly: Story = {
  args: {
    canEdit: false,
    state: { pdfSource: "manual_upload", pdfFileKey: "invoices/pdf/1.pdf" },
  },
};

export const Loading: Story = {
  args: { state: {}, lookupLoading: true, downloading: true },
};
