import { renderHook, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  announceReconciliationApplied,
  useReconciliationTabSync,
} from "./useReconciliationTabSync";

it("chỉ tab nghe đúng kênh được báo khi tab khác ghi xong", async () => {
  const [mine, other] = [vi.fn(), vi.fn()];
  renderHook(() => {
    useReconciliationTabSync("a", mine);
    useReconciliationTabSync("b", other);
  });
  announceReconciliationApplied("a");
  await waitFor(() => expect(mine).toHaveBeenCalledTimes(1));
  expect(other).not.toHaveBeenCalled();
});
