/**
 * Nhãn hiển thị của nội dung phiếu thu chi garage. Giá trị lưu (DB, API) là chuỗi trong
 * `garageCaseVoucherCatalog.ts` và không đổi; chỉ đổi cách hiện. Giá trị không có trong bảng
 * (ví dụ "4. HHBH", "2. Tất toán") hiện đúng như đã lưu.
 */
const CONTENT_LABEL_CODE: Readonly<Record<string, string>> = {
  "1. KH thanh toán": "customerPays",
  "3. BH thanh toán": "insurancePays",
  "5. HH Bán hàng": "salesCommission",
  "6. HH Xưởng": "workshopCommission",
  "6.1. HH môi giới": "brokerCommission",
  "6.2. HH giám định viên": "assessorCommission",
  "6.3. HH chung": "generalCommission",
};

/** Nhãn hiển thị của một giá trị nội dung đã lưu. `t` là hàm dịch của V2. */
export function garageVoucherContentLabel(
  t: (key: string) => string,
  value: string | null | undefined,
): string {
  if (!value) return "";
  const code = CONTENT_LABEL_CODE[value];
  return code ? t(`v2.garageCaseVouchers.form.contentLabel.${code}`) : value;
}
