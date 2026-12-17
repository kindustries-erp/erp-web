import { describe, expect, it } from "vitest";

import { addNetoffDraftLine, summarizeNetoffDraft } from "./netoffDraft.rule";
import type { NetoffCandidate } from "../types/netoff.types";

const candidate = (targetId: string, remaining: number): NetoffCandidate => ({
  targetId,
  code: targetId,
  issueDate: null,
  partnerName: null,
  remaining,
  reasons: [],
});

describe("netoffDraft", () => {
  it("điền sẵn số nhỏ hơn giữa dư dòng tiền và dư chứng từ, không thêm trùng", () => {
    let lines = addNetoffDraftLine([], candidate("a", 70), 100);
    lines = addNetoffDraftLine(lines, candidate("b", 70), 100);
    lines = addNetoffDraftLine(lines, candidate("b", 70), 100);
    expect(lines.map((l) => l.amount)).toEqual([70, 30]);
    expect(addNetoffDraftLine(lines, candidate("c", 5), 100)[2].amount).toBe(
      null,
    );
  });

  it("báo vượt dòng tiền, vượt chứng từ và thiếu số; không lệch số thực", () => {
    const lines = addNetoffDraftLine([], candidate("a", 0.1), 0.3);
    const both = addNetoffDraftLine(lines, candidate("b", 0.2), 0.3);
    expect(summarizeNetoffDraft(both, 0.3)).toMatchObject({
      total: 0.3,
      remainingAfter: 0,
      valid: true,
    });
    expect(summarizeNetoffDraft(both, 0.2).overSource).toBe(true);
    expect(
      summarizeNetoffDraft(
        [
          { ...both[0], amount: 1 },
          { ...both[1], amount: null },
        ],
        5,
      ).lineErrors,
    ).toEqual({ a: "overTarget", b: "required" });
  });

  it("phiếu nháp rỗng thì chưa gửi được", () => {
    expect(summarizeNetoffDraft([], 10).valid).toBe(false);
  });
});
