import { describe, expect, it } from "vitest";
import {
  buildTSides,
  interBookBalance,
  type JournalTLine,
} from "./journalTDiagram";

const line = (code: string, debit: number, credit: number): JournalTLine => ({
  accountId: code,
  accountCode: code,
  accountName: null,
  debit,
  credit,
});

describe("buildTSides", () => {
  it("gộp dòng cùng tài khoản, tổng hai bên bằng tổng các dòng", () => {
    const sides = buildTSides([
      line("1563011", 100, 0),
      line("331011", 0, 350),
      line("1563011", 200, 0),
      line("133", 50, 0),
    ]);
    expect(sides.debit.map((a) => [a.code, a.amount])).toEqual([
      ["1563011", 300],
      ["133", 50],
    ]);
    expect(sides).toMatchObject({
      totalDebit: 350,
      totalCredit: 350,
      difference: 0,
    });
  });

  it("tài khoản có cả Nợ và Có thì nằm ở hai bên", () => {
    const sides = buildTSides([line("131", 10, 0), line("131", 0, 4)]);
    expect(sides.debit).toHaveLength(1);
    expect(sides.credit).toHaveLength(1);
    expect(sides.difference).toBe(6);
  });
});

describe("interBookBalance", () => {
  it("1388 của hai sổ bù nhau thì còn 0", () => {
    expect(
      interBookBalance([line("1388011", 0, 200), line("1388010", 200, 0)]),
    ).toEqual({ debit: 200, credit: 200, difference: 0 });
  });

  it("không dùng 1388 thì không kiểm", () => {
    expect(interBookBalance([line("331", 0, 1)])).toBeNull();
  });
});
