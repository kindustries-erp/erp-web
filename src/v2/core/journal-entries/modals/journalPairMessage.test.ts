import { describe, expect, it } from "vitest";
import type { JournalEntry, JournalStatus } from "../domain/journalEntry";
import {
  journalApproveMessage,
  journalPairMessage,
} from "./journalPairMessage";

const t = (_key: string, fallback?: string) => fallback ?? "";
const entry = (
  id: string,
  pairId?: string,
  status: JournalStatus = "PENDING",
) =>
  ({
    id,
    status,
    reference: "GGR-1",
    totalAmount: 500,
    siblings: pairId ? [{ id: pairId, status: "PENDING" }] : [],
  }) as unknown as JournalEntry;

describe("journalPairMessage", () => {
  it("nêu chứng từ và kết quả của cả cặp", () => {
    expect(journalPairMessage(t, "reject", entry("a", "b"))).toMatch(
      /GGR-1 có hai bút toán.*cùng bị từ chối/,
    );
  });

  it("không có cặp thì rỗng", () => {
    expect(journalPairMessage(t, "reject", entry("a"))).toBe("");
  });
});

describe("journalApproveMessage", () => {
  it("duyệt một bút toán có cặp", () => {
    expect(journalApproveMessage(t, ["a"], [entry("a", "b")], false)).toMatch(
      /cùng ghi sổ/,
    );
  });

  it("chọn nhiều: chỉ đếm bút toán cặp chưa được chọn", () => {
    const entries = [entry("a", "b"), entry("b", "a"), entry("c", "d")];
    expect(journalApproveMessage(t, ["a", "b", "c"], entries, false)).toBe(
      "Ghi sổ số bút toán đã chọn: 3. Kèm 1 bút toán cặp cùng chứng từ.",
    );
  });

  it("quá nhiều thì nhắc chung", () => {
    expect(journalApproveMessage(t, ["a", "b"], [], true)).toMatch(
      /cũng được ghi sổ/,
    );
  });
});
