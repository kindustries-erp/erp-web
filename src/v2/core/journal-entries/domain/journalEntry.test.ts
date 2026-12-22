import { describe, expect, it } from "vitest";
import {
  formatJournalDate,
  toJournalForm,
  toJournalPayload,
  validateJournalForm,
  type JournalEntry,
} from "./journalEntry";

const line = (id: string, debit: number, credit: number) => ({
  id,
  accountId: `acc-${id}`,
  accountCode: id,
  accountName: id,
  branchId: `branch-${id}`,
  invoiceFlag: id === "1" ? 1 : null,
  debit,
  credit,
  description: null,
});

const entry = {
  entryDate: "2026-12-01",
  description: "HĐ 1",
  lines: [line("1", 100, 0), line("2", 0, 100)],
} as JournalEntry;

describe("journalEntry domain", () => {
  it("giữ cờ hóa đơn của dòng gốc khi lưu", () => {
    const payload = toJournalPayload(toJournalForm(entry), entry);
    expect(payload.lines.map((l) => l.invoiceFlag)).toEqual([1, null]);
  });

  it("giữ chi nhánh của dòng gốc khi lưu", () => {
    const payload = toJournalPayload(toJournalForm(entry), entry);
    expect(payload.lines.map((l) => l.branchId)).toEqual([
      "branch-1",
      "branch-2",
    ]);
  });

  it("chặn bút toán lệch Nợ Có và dòng ghi cả hai vế", () => {
    const form = toJournalForm(entry);
    expect(validateJournalForm(form)).toBeNull();
    const [debit, credit] = form.lines;
    expect(
      validateJournalForm({
        ...form,
        lines: [debit, { ...credit, credit: 9 }],
      }),
    ).toBe("balance");
    expect(
      validateJournalForm({
        ...form,
        lines: [{ ...debit, credit: 1 }, credit],
      }),
    ).toBe("side");
    expect(validateJournalForm({ ...form, lines: [debit] })).toBe("lines");
  });

  it("định dạng ngày", () => {
    expect(formatJournalDate("2026-12-05")).toBe("05/12/2026");
    expect(formatJournalDate(null)).toBe("—");
  });
});
