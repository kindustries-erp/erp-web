import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useGarageReconCaseChanges } from "./useGarageReconCaseChanges";

const hidden = vi.spyOn(document, "hidden", "get");
afterEach(() => hidden.mockReset());

it("sửa phiếu ở tab khác: quay lại mới lấy số liệu, chỉ một lần", async () => {
  const onChanged = vi.fn();
  renderHook(() => useGarageReconCaseChanges(onChanged));
  hidden.mockReturnValue(true);
  const other = new BroadcastChannel("garage-case-data");
  other.postMessage("tab-khac");
  other.postMessage("tab-khac");
  await act(() => new Promise((done) => setTimeout(done, 50)));
  expect(onChanged).not.toHaveBeenCalled();
  hidden.mockReturnValue(false);
  document.dispatchEvent(new Event("visibilitychange"));
  document.dispatchEvent(new Event("visibilitychange"));
  expect(onChanged).toHaveBeenCalledTimes(1);
  other.close();
});
