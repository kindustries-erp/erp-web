import type {
  InvoiceDirection,
  InvoiceRow,
  PostingStatus,
} from "../invoice.types";

export const BRANCHES = [
  { value: "hn", label: "Chi nhánh Hà Nội" },
  { value: "hcm", label: "Chi nhánh TP.HCM" },
  { value: "dn", label: "Chi nhánh Đà Nẵng" },
];

/** Nhãn mọi chi nhánh của hóa đơn, nối bằng dấu phẩy; dùng branchId khi chưa có danh sách. */
export function branchLabelsOf(
  branchIds: string[] | undefined,
  branchId: string | null | undefined,
): string {
  const ids = branchIds?.length ? branchIds : branchId ? [branchId] : [];
  return ids
    .map((id) => BRANCHES.find((b) => b.value === id)?.label)
    .filter((label): label is string => !!label)
    .join(", ");
}

export const POSTING_OPTIONS = [
  { value: "POSTED", label: "Đã hạch toán" },
  { value: "UNPOSTED", label: "Chưa hạch toán" },
];

const PARTNERS = [
  ["Công ty TNHH Phụ tùng An Phát", "0100109106"],
  ["Công ty CP Thương mại Hòa Bình", "0301234567"],
  ["Doanh nghiệp tư nhân Minh Quân", "0401987654"],
  ["Công ty TNHH Vận tải Sao Việt", "0102345678"],
  ["Công ty CP Điện máy Tân Tiến", "0309876543"],
] as const;

const TAX_TABS: InvoiceRow["taxTab"][] = [
  "new",
  "new",
  "new",
  "replacement",
  "adjustment",
];

/** Sinh dữ liệu xác định theo chỉ số, nên test và story luôn thấy cùng kết quả */
export const makeInvoices = (
  direction: InvoiceDirection,
  count = 60,
): InvoiceRow[] =>
  Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const [partner, taxCode] = PARTNERS[i % PARTNERS.length]!;
    const preVat = (((i * 37) % 90) + 10) * 100000;
    const vat = Math.round(preVat * 0.1);
    const total = preVat + vat;
    const posting: PostingStatus = i % 3 === 0 ? "POSTED" : "UNPOSTED";
    return {
      id: `${direction}-${n}`,
      direction,
      invoiceNo: String(1000 + n),
      serialNo: direction === "IN" ? "C26TGA" : "C26TAA",
      invoiceDate: `2026-${String((i % 12) + 1).padStart(2, "0")}-${String((i % 27) + 1).padStart(2, "0")}`,
      partner,
      taxCode,
      taxTab: TAX_TABS[i % TAX_TABS.length]!,
      branchId: BRANCHES[i % BRANCHES.length]!.value,
      preVat,
      vat,
      total,
      paid: posting === "POSTED" ? total : Math.round(total * ((i % 4) / 4)),
      posting,
      note: "",
    };
  });

export const formatMoney = (value: number): string =>
  `${value.toLocaleString("vi-VN")} ₫`;
