import { describe, expect, it } from "vitest";
import {
  buildPostingRequest,
  isKeepingEntry,
  postingViewOf,
} from "./useCashPostingDraft";
import type { CashTransactionDto } from "../api/dtos/cashTransaction.dto";

const UNPOSTED = {
  id: "t1",
  postingStatus: "UNPOSTED",
} as unknown as CashTransactionDto;

const POSTED = {
  ...UNPOSTED,
  postingStatus: "POSTED",
  journalEntryId: "J1",
  lines: [
    { accountId: "1111", debit: 500, credit: 0 },
    { accountId: "131", debit: 0, credit: 500 },
  ],
} as unknown as CashTransactionDto;

describe("bút toán sổ cũ", () => {
  it("chỉ giữ khi giao dịch đã ghi sổ", () => {
    expect(isKeepingEntry(UNPOSTED)).toBe(false);
    expect(isKeepingEntry(POSTED)).toBe(true);
  });

  it.each([
    [false, false, "SKIP"],
    [true, true, "SKIP"],
    [false, true, "UNPOST"],
  ])("giữ=%s, đã ghi=%s thì %s", (keep, posted, mode) => {
    expect(buildPostingRequest(keep, posted)).toEqual({ mode });
  });

  it("chưa ghi sổ thì không có tóm tắt", () => {
    expect(postingViewOf(UNPOSTED, false).summary).toBeNull();
  });

  it("đã ghi sổ thì tóm tắt cân bằng và có số bút toán", () => {
    const view = postingViewOf(POSTED, true);
    expect(view.summary?.balanced).toBe(true);
    expect(view.journalNo).toBe("J1");
  });
});
