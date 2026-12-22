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

export const FailedManual: Story = {
  args: {
    state: {
      pdfSource: "failed",
      pdfError: "Cổng BKAV dùng reCAPTCHA, không tải tự động được",
      pdfFailKind: "manual",
      pdfAttempts: 1,
      pdfAttemptedAt: "2026-12-18T03:40:00.000Z",
    },
    lookup: {
      providerCode: "BKAV",
      providerName: "BKAV eHoadon",
      msttcgp: "0101360697",
      lookupCode: "M1-26-PVPP0-00000023279",
      lookupUrl: "https://van.ehoadon.vn/TCHD",
      hints: [],
    },
  },
};

export const FailedRetryable: Story = {
  args: {
    state: {
      pdfSource: "failed",
      pdfError: "Tra cứu trên cổng HILO thất bại (HTTP 502)",
      pdfFailKind: "retryable",
      pdfAttempts: 2,
      pdfAttemptedAt: "2026-12-18T09:40:00.000Z",
    },
  },
};

export const FailedNotFound: Story = {
  args: {
    state: {
      pdfSource: "failed",
      pdfError: "Không tìm thấy hóa đơn trên cổng HILO với mã tra cứu: X",
      pdfFailKind: "not_found",
    },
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
