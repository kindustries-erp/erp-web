export type GarageCaseProgressState = "paid" | "partial" | "unpaid" | "open";

export interface GarageCaseProgress {
  state: GarageCaseProgressState;
  /** Phần trăm đã thu/chi, làm tròn xuống để 100% chỉ hiện khi đủ thật. */
  rate: number | null;
}

/**
 * `balance` do API trả: null khi phiếu chưa hoàn thành (không có "còn thu", "còn trả"),
 * khi đó không kết luận đã đủ hay chưa. Trả null khi không có gì để hiện.
 */
export function resolveCaseProgress(
  total: number | null,
  paid: number,
  balance: number | null,
): GarageCaseProgress | null {
  if (!total && !paid && !balance) return null;
  const rate = total ? Math.min(100, Math.floor((paid / total) * 100)) : null;
  if (balance === null) return { state: "open", rate };
  if (balance <= 0) return { state: "paid", rate };
  return { state: paid > 0 ? "partial" : "unpaid", rate };
}
