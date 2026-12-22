import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useReconciliationFeedback } from "./ReconciliationPanel.feedback";

const showToast = vi.fn();
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: (pick: (s: { showToast: typeof showToast }) => unknown) =>
    pick({ showToast }),
}));

const stale = {
  code: "RECONCILIATION_STALE",
  severity: "error",
  message: "BNK-1 đã đổi sau khi xem trước, hãy upload lại",
  ref: null,
  rowNumber: 2,
};

describe("useReconciliationFeedback", () => {
  it("lệnh bị từ chối: giữ issues có mã và báo toast; thành công thì xóa", () => {
    const { result } = renderHook(() => useReconciliationFeedback((k) => k));
    act(() =>
      result.current.fail("preview.applyError")({
        response: { data: { message: stale.message, issues: [stale] } },
      }),
    );
    expect(result.current.issues).toEqual([stale]);
    expect(showToast).toHaveBeenLastCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
    act(() => result.current.done("ok"));
    expect(result.current.issues).toEqual([]);
    expect(showToast).toHaveBeenLastCalledWith({
      title: "ok",
      variant: "success",
    });
  });

  it("lỗi không có issues (vd. mất mạng) thì danh sách rỗng", () => {
    const { result } = renderHook(() => useReconciliationFeedback((k) => k));
    act(() => result.current.fail("revert.error")(new Error("x")));
    expect(result.current.issues).toEqual([]);
  });
});
