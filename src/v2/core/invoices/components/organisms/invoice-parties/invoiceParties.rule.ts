import type { InvoiceRow } from "../../../domain/invoice.types";

export type InvoicePartyRole = "supplier" | "customer" | "self";

export interface InvoiceParty {
  side: "seller" | "buyer";
  role: InvoicePartyRole;
  name: string;
  /** Người mua hàng đi kèm tên đơn vị; trống khi đã dùng làm tên. */
  contact?: string;
  taxCode?: string;
  nationalId?: string;
  address?: string;
  /** Hóa đơn chỉ ghi tài khoản của bên bán */
  bankAccount?: string;
}

const clean = (value?: string | null) => value?.trim() || undefined;

/**
 * Bên bán, bên mua của hóa đơn. Mua vào thì bên mua là công ty mình, bán ra thì bên bán.
 * Bên đối tác thiếu tên hoặc MST thì lấy theo đầu hóa đơn; bên công ty mình không suy đoán.
 */
export function resolveInvoiceParties(
  invoice: InvoiceRow,
): [InvoiceParty, InvoiceParty] {
  const isOut = invoice.direction === "OUT";
  const partner = clean(invoice.partner);
  const partnerTaxCode = clean(invoice.taxCode);
  const personalName = clean(invoice.buyerPersonalName);
  const buyerName = clean(invoice.buyerName);
  const buyer = buyerName ?? personalName ?? (isOut ? partner : undefined);

  return [
    {
      side: "seller",
      role: isOut ? "self" : "supplier",
      name: clean(invoice.sellerName) ?? (isOut ? undefined : partner) ?? "—",
      taxCode:
        clean(invoice.sellerTaxCode) ?? (isOut ? undefined : partnerTaxCode),
      address: clean(invoice.sellerAddress),
      bankAccount: clean(invoice.sellerBank),
    },
    {
      side: "buyer",
      role: isOut ? "customer" : "self",
      name: buyer ?? "—",
      contact: personalName !== buyer ? personalName : undefined,
      taxCode:
        clean(invoice.buyerTaxCode) ?? (isOut ? partnerTaxCode : undefined),
      nationalId: clean(invoice.buyerCccd),
      address: clean(invoice.buyerAddress),
    },
  ];
}
