export interface AccountRef {
  id: string;
  code: string;
  name: string;
}

/** Tài khoản API gợi ý cho một chứng từ (`suggestedAccounting`), chỉ để hiển thị */
export interface SuggestedAccounting {
  debit: AccountRef | null;
  credit: AccountRef | null;
  vat: AccountRef | null;
  isFallback: boolean;
}

type Translate = (key: string, fallback?: string) => string;

/** Dòng tóm tắt `Nợ 1561, 1331 · Có 331` cho ô bảng */
export function describeSuggestedAccounting(
  suggested: SuggestedAccounting | null | undefined,
  direction: "IN" | "OUT",
  t: Translate,
) {
  if (!suggested) return t("v2.postingRules.lookup.missing", "Chưa cấu hình");
  const codes = (...refs: (AccountRef | null)[]) =>
    refs.flatMap((ref) => (ref ? [ref.code] : [])).join(", ") || "?";
  const debit =
    direction === "IN"
      ? codes(suggested.debit, suggested.vat)
      : codes(suggested.debit);
  const credit =
    direction === "OUT"
      ? codes(suggested.credit, suggested.vat)
      : codes(suggested.credit);
  const text = `${t("v2.postingRules.sides.DEBIT", "Nợ")} ${debit} · ${t("v2.postingRules.sides.CREDIT", "Có")} ${credit}`;
  return suggested.isFallback
    ? `${text} (${t("v2.postingRules.lookup.fallback", "Mặc định")})`
    : text;
}
