import type { Meta, StoryObj } from "@storybook/react";
import "../../locales/invoicesSync.locale";
import { InvoiceFileExportPreview } from "./InvoiceFileExportPreview";

const preview = {
  invoiceCount: 54,
  limit: 500,
  overLimit: false,
  invoicesWithFiles: 48,
  fileCount: 74,
  knownBytes: 24_044_095,
  unknownSizeCount: 0,
};

const meta: Meta<typeof InvoiceFileExportPreview> = {
  title: "Modules/InvoicesFinance/InvoiceFileExportPreview",
  component: InvoiceFileExportPreview,
  args: { preview, loading: false, error: null },
};

export default meta;
type Story = StoryObj<typeof InvoiceFileExportPreview>;

export const Ready: Story = {};
export const Counting: Story = { args: { loading: true } };
export const OverLimit: Story = {
  args: { preview: { ...preview, invoiceCount: 2760, overLimit: true } },
};
export const NoFiles: Story = {
  args: { preview: { ...preview, invoicesWithFiles: 0, fileCount: 0 } },
};
export const Failed: Story = { args: { error: "Không đếm được số hóa đơn" } };
