import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2TablePreferencesReady } from "./useV2TablePreferencesReady";
import { loadV2TablePreferences } from "./v2ServerPreferences";

vi.mock("./v2ServerPreferences", () => ({ loadV2TablePreferences: vi.fn() }));

describe("useV2TablePreferencesReady", () => {
  let finish: Record<string, () => void>;

  beforeEach(() => {
    finish = {};
    vi.mocked(loadV2TablePreferences)
      .mockReset()
      .mockImplementation(
        (id) => new Promise((resolve) => (finish[id ?? ""] = resolve)),
      );
  });

  it("chưa đăng nhập thì không tải và không chặn", () => {
    const { result } = renderHook(() => useV2TablePreferencesReady());
    expect(result.current).toBe(true);
    expect(loadV2TablePreferences).not.toHaveBeenCalled();
  });

  it("chờ tải xong mới báo sẵn sàng, đổi người dùng thì tải lại", async () => {
    const { result, rerender } = renderHook(
      ({ id }) => useV2TablePreferencesReady(id),
      { initialProps: { id: "u1" } },
    );
    expect(result.current).toBe(false);
    await act(async () => finish.u1());
    await waitFor(() => expect(result.current).toBe(true));

    rerender({ id: "u2" });
    expect(result.current).toBe(false);
    await act(async () => finish.u2());
    await waitFor(() => expect(result.current).toBe(true));
    expect(loadV2TablePreferences).toHaveBeenCalledTimes(2);
  });
});
