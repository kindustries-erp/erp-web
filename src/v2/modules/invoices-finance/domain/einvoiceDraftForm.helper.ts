import { VAT_PERCENT_RATES } from "@/v2/core/vat-rates";
import type { ManualEinvoice } from "./einvoiceDraft.type";

/** Giá trị ô thuế suất "Không chịu thuế". */
export const NO_TAX = "NONE";
export const EINVOICE_TAX_OPTIONS = [
  ...[...VAT_PERCENT_RATES].reverse().map(String),
  NO_TAX,
];
/** Dòng chưa chọn thuế: `fillEinvoiceDefaultTax` điền mức mặc định đang cài. */
const UNSET_TAX = "";
const TAX_CODE = /^(\d{10}(-\d{3})?|\d{12})$/;
const ID_NUMBER = /^\d{9,12}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface EinvoiceDraftFormLine {
  key: string;
  itemName: string;
  unitName: string;
  quantity: number | null;
  unitPrice: number | null;
  taxRate: string;
  /** Không sửa trên form nhưng giữ lại khi cập nhật nháp. */
  itemCode: string | null;
}

export interface EinvoiceDraftForm {
  name: string;
  taxCode: string;
  address: string;
  email: string;
  phone: string;
  idNumber: string;
  note: string;
  lines: EinvoiceDraftFormLine[];
}

/** Khóa lỗi (`v2.einvoiceDrafts.errors.*`) theo trường; lỗi dòng dùng khóa `line:<key>`. */
export type EinvoiceDraftFormErrors = Record<string, string>;

let lineSeq = 0;
export const emptyEinvoiceLine = (): EinvoiceDraftFormLine => ({
  key: `l${++lineSeq}`,
  itemName: "",
  unitName: "",
  quantity: 1,
  unitPrice: null,
  taxRate: UNSET_TAX,
  itemCode: null,
});

export function toEinvoiceForm(
  manual?: ManualEinvoice | null,
): EinvoiceDraftForm {
  const b = manual?.buyer;
  return {
    name: b?.name ?? "",
    taxCode: b?.taxCode ?? "",
    address: b?.address ?? "",
    email: b?.email ?? "",
    phone: b?.phone ?? "",
    idNumber: b?.idNumber ?? "",
    note: manual?.note ?? "",
    lines: manual?.lines.length
      ? manual.lines.map((l) => ({
          ...emptyEinvoiceLine(),
          itemName: l.itemName,
          unitName: l.unitName ?? "",
          quantity: l.quantity,
          unitPrice: l.unitPrice,
          taxRate: l.taxRate == null ? NO_TAX : String(l.taxRate),
          itemCode: l.itemCode ?? null,
        }))
      : [emptyEinvoiceLine()],
  };
}

/** Điền thuế suất mặc định đang cài vào dòng chưa chọn; chưa tải được cài đặt thì để trống. */
export const fillEinvoiceDefaultTax = (
  form: EinvoiceDraftForm,
  defaultRate: number | null,
): EinvoiceDraftForm =>
  defaultRate === null
    ? form
    : {
        ...form,
        lines: form.lines.map((l) =>
          l.taxRate === UNSET_TAX ? { ...l, taxRate: String(defaultRate) } : l,
        ),
      };

/** Làm tròn đồng từng dòng như backend: thành tiền rồi tới thuế. */
export function einvoiceLineAmounts(l: EinvoiceDraftFormLine) {
  const beforeTax = Math.round((l.quantity ?? 0) * (l.unitPrice ?? 0));
  const rate = l.taxRate === NO_TAX ? 0 : Number(l.taxRate);
  return { beforeTax, tax: Math.round((beforeTax * rate) / 100) };
}

export function einvoiceFormTotals(lines: readonly EinvoiceDraftFormLine[]) {
  const totals = { beforeTax: 0, tax: 0, total: 0 };
  for (const line of lines) {
    const { beforeTax, tax } = einvoiceLineAmounts(line);
    totals.beforeTax += beforeTax;
    totals.tax += tax;
    totals.total += beforeTax + tax;
  }
  return totals;
}

export function validateEinvoiceForm(
  form: EinvoiceDraftForm,
): EinvoiceDraftFormErrors {
  const errors: EinvoiceDraftFormErrors = {};
  const taxCode = form.taxCode.trim();
  const idNumber = form.idNumber.trim();
  const email = form.email.trim();
  if (!form.name.trim()) errors.name = "name";
  if (taxCode && !TAX_CODE.test(taxCode)) errors.taxCode = "taxCode";
  if (taxCode && !form.address.trim()) errors.address = "address";
  if (!taxCode && idNumber && !ID_NUMBER.test(idNumber))
    errors.idNumber = "idNumber";
  if (email && !EMAIL.test(email)) errors.email = "email";
  for (const line of form.lines)
    if (!line.itemName.trim()) errors[`line:${line.key}`] = "lineName";
    else if (einvoiceLineAmounts(line).beforeTax <= 0)
      errors[`line:${line.key}`] = "lineAmount";
    else if (line.taxRate === UNSET_TAX) errors[`line:${line.key}`] = "lineTax";
  return errors;
}

const text = (v: string) => v.trim() || null;

export function toManualEinvoice(form: EinvoiceDraftForm): ManualEinvoice {
  const taxCode = text(form.taxCode);
  return {
    buyer: {
      name: form.name.trim(),
      taxCode,
      address: text(form.address),
      email: text(form.email),
      phone: text(form.phone),
      // Có MST là xuất cho đơn vị, không dùng CCCD.
      idNumber: taxCode ? null : text(form.idNumber),
    },
    lines: form.lines.map((l) => ({
      itemCode: l.itemCode,
      itemName: l.itemName.trim(),
      unitName: text(l.unitName),
      quantity: l.quantity ?? 0,
      unitPrice: l.unitPrice ?? 0,
      taxRate: l.taxRate === NO_TAX ? null : Number(l.taxRate),
    })),
    note: text(form.note),
  };
}
