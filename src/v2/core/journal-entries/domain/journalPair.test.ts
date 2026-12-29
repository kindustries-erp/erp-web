import { describe, expect, it } from "vitest";
import type { JournalStatus } from "./journalEntry";
import { isPairPosted, livePairOf, pairFollowers } from "./journalPair";

const entry = (status: JournalStatus, pair: JournalStatus) => ({
  status,
  siblings: [
    { id: "s", entryNo: null, status: pair, invoiceFlag: 0, totalAmount: 1 },
  ],
});

describe("cặp bút toán", () => {
  it("cả hai còn chờ thì xử lý cùng nhau", () => {
    expect(pairFollowers(entry("PENDING", "PENDING"))).toHaveLength(1);
    expect(isPairPosted(entry("PENDING", "PENDING"))).toBe(false);
  });

  it("cặp đã ghi sổ: không đi theo và chặn từ chối riêng", () => {
    expect(pairFollowers(entry("PENDING", "POSTED"))).toHaveLength(0);
    expect(isPairPosted(entry("PENDING", "POSTED"))).toBe(true);
  });

  it("bút toán đã từ chối không còn cặp", () => {
    expect(livePairOf(entry("REJECTED", "PENDING"))).toHaveLength(0);
    expect(livePairOf(entry("PENDING", "CANCELLED"))).toHaveLength(0);
    expect(livePairOf(undefined)).toEqual([]);
  });
});
