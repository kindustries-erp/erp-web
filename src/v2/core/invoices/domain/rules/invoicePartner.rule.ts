interface InvoicePartnerSource {
  direction?: string | null;
  sellerName?: string | null;
  buyerName?: string | null;
  buyerPersonalName?: string | null;
}

const clean = (value?: string | null) => value?.trim() || undefined;

/**
 * Tên đối tác của hóa đơn: mua vào lấy người bán, bán ra lấy người mua.
 * Khách cá nhân không có tên đơn vị (`buyerName` trống) thì lấy `buyerPersonalName`.
 */
export const resolveInvoicePartnerName = (
  invoice: InvoicePartnerSource,
): string | undefined =>
  invoice.direction === "IN"
    ? clean(invoice.sellerName)
    : (clean(invoice.buyerName) ?? clean(invoice.buyerPersonalName));
