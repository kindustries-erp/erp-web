interface AccountOptionRow {
  id: string;
  accountCode?: string;
  account_code?: string;
  accountName?: string;
  account_name?: string;
  baseAccountId?: string | null;
}

export interface MoneyAccountOption {
  value: string;
  label: string;
}

/**
 * TK kế toán cho danh mục tiền: chỉ TK gốc theo đầu mã (111 quỹ, 112 ngân hàng). TK con
 * `<gốc><CN><Y>` do hệ thống tự chọn theo chi nhánh và Loại sổ nên không hiện ở đây.
 */
export function moneyAccountOptions(
  accounts: unknown,
  prefix: "111" | "112",
): MoneyAccountOption[] {
  const list: AccountOptionRow[] = Array.isArray(accounts)
    ? accounts
    : ((accounts as { items?: AccountOptionRow[] } | null)?.items ?? []);
  return list
    .filter((a) => !a.baseAccountId)
    .filter((a) => (a.accountCode ?? a.account_code ?? "").startsWith(prefix))
    .map((a) => ({
      value: a.id,
      label: `${a.accountCode ?? a.account_code} - ${a.accountName ?? a.account_name}`,
    }));
}
