import type { NetoffCandidate, NetoffDraftLine } from "../types/netoff.types";

const cents = (value: number) => Math.round(value * 100);

export type NetoffLineError = "required" | "overTarget";

export interface NetoffDraftSummary {
  total: number;
  /** Số còn lại của dòng tiền sau khi cấn các dòng đang chọn (âm nếu vượt). */
  remainingAfter: number;
  lineErrors: Record<string, NetoffLineError>;
  overSource: boolean;
  valid: boolean;
}

/** Tính trước khi gửi; server vẫn kiểm lại toàn bộ. */
export function summarizeNetoffDraft(
  lines: NetoffDraftLine[],
  sourceRemaining: number,
): NetoffDraftSummary {
  const lineErrors: Record<string, NetoffLineError> = {};
  let total = 0;
  for (const line of lines) {
    const amount = line.amount ?? 0;
    if (amount <= 0) lineErrors[line.targetId] = "required";
    else if (cents(amount) > cents(line.remaining)) {
      lineErrors[line.targetId] = "overTarget";
    }
    total += cents(amount);
  }
  const after = cents(sourceRemaining) - total;
  const overSource = after < 0;
  return {
    total: total / 100,
    remainingAfter: after / 100,
    lineErrors,
    overSource,
    valid: lines.length > 0 && !overSource && !Object.keys(lineErrors).length,
  };
}

/** Thêm một chứng từ vào phiếu nháp, điền sẵn số nhỏ hơn giữa hai bên. */
export function addNetoffDraftLine(
  lines: NetoffDraftLine[],
  candidate: NetoffCandidate,
  sourceRemaining: number,
): NetoffDraftLine[] {
  if (lines.some((l) => l.targetId === candidate.targetId)) return lines;
  const left = summarizeNetoffDraft(lines, sourceRemaining).remainingAfter;
  const amount = Math.min(Math.max(left, 0), candidate.remaining);
  return [
    ...lines,
    {
      targetId: candidate.targetId,
      code: candidate.code,
      partnerName: candidate.partnerName,
      remaining: candidate.remaining,
      amount: amount > 0 ? amount : null,
    },
  ];
}
