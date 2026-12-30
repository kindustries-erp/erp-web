import type { DebtDiagnosisMatchedBy } from "../types/debtDiagnosis.types";

/** Khớp theo số tiền thì cần nói rõ khoản nào; biển số, mã phiếu, tên khách đã hiện ngay trên lựa chọn. */
const AMOUNT_MATCHES: readonly DebtDiagnosisMatchedBy[] = [
  "TOTAL",
  "CUSTOMER",
  "INSURER",
  "OUTSTANDING",
  "RECEIPT",
  "PAYMENT",
];

/** Câu "Khớp tổng phiếu, phiếu thu PT-1"; không khớp theo số tiền thì trả chuỗi rỗng. */
export function debtMatchText(
  t: (key: string, params?: Record<string, string>) => string,
  matchedBy: DebtDiagnosisMatchedBy[],
  voucherCodes: string[],
): string {
  const parts = AMOUNT_MATCHES.filter((m) => matchedBy.includes(m)).map((m) =>
    t(`v2.debts.diagnosis.match.${m}`),
  );
  if (!parts.length) return "";
  return t("v2.debts.diagnosis.match.label", {
    parts: [parts.join(", "), voucherCodes.join(", ")]
      .filter(Boolean)
      .join(" "),
  });
}
