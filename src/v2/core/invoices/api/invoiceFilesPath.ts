/** Đường dẫn file đính kèm của hóa đơn, cũng là khóa cache của danh sách tệp. */
export const invoiceFilesPath = (invoiceId: string) =>
  `/api/v2/invoices/${invoiceId}/attachments`;
