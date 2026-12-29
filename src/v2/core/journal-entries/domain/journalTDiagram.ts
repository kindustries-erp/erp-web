import type { JournalEntryLine } from "./journalEntry";

export type JournalTLine = Pick<
  JournalEntryLine,
  "accountId" | "accountCode" | "accountName" | "debit" | "credit"
>;

/** Một tài khoản ở một bên của chữ T, đã cộng các dòng cùng tài khoản */
export interface JournalTAccount {
  accountId: string;
  code: string | null;
  name: string | null;
  amount: number;
}

export interface JournalTSides {
  debit: JournalTAccount[];
  credit: JournalTAccount[];
  totalDebit: number;
  totalCredit: number;
  /** Nợ trừ Có; 0 là đã cân */
  difference: number;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

const sumOf = (rows: { amount: number }[]) =>
  round2(rows.reduce((sum, row) => sum + row.amount, 0));

const groupSide = (
  lines: JournalTLine[],
  side: "debit" | "credit",
): JournalTAccount[] => {
  const accounts = new Map<string, JournalTAccount>();
  for (const line of lines) {
    if (!line[side]) continue;
    const current = accounts.get(line.accountId);
    if (current) current.amount = round2(current.amount + line[side]);
    else
      accounts.set(line.accountId, {
        accountId: line.accountId,
        code: line.accountCode,
        name: line.accountName,
        amount: line[side],
      });
  }
  return [...accounts.values()];
};

/** Hai bên của chữ T: Nợ bên trái, Có bên phải, giữ thứ tự dòng */
export const buildTSides = (lines: JournalTLine[]): JournalTSides => {
  const debit = groupSide(lines, "debit");
  const credit = groupSide(lines, "credit");
  const totalDebit = sumOf(debit);
  const totalCredit = sumOf(credit);
  return {
    debit,
    credit,
    totalDebit,
    totalCredit,
    difference: round2(totalDebit - totalCredit),
  };
};

/** Tài khoản chuyển giữa hai sổ; cộng cả hai sổ phải về 0 */
export const INTER_BOOK_ACCOUNT = "1388";

/** Số dư tài khoản chuyển giữa sổ tính trên cả hai bút toán; null khi không bút toán nào dùng */
export const interBookBalance = (lines: JournalTLine[]) => {
  const used = lines.filter((line) =>
    line.accountCode?.startsWith(INTER_BOOK_ACCOUNT),
  );
  if (!used.length) return null;
  const { totalDebit, totalCredit, difference } = buildTSides(used);
  return { debit: totalDebit, credit: totalCredit, difference };
};
