import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useReconciliationSession } from "./useReconciliationSession";

const setup = (scope: string | null) => {
  const api = {
    open: vi.fn().mockResolvedValue({ id: "s", version: 1 }),
    get: vi.fn().mockResolvedValue({ id: "s", version: 4 }),
    refresh: vi.fn().mockResolvedValue({ id: "s", version: 5 }),
  };
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return {
    api,
    ...renderHook(() => useReconciliationSession("test", scope, api), {
      wrapper,
    }),
  };
};

describe("useReconciliationSession", () => {
  it("thiếu phạm vi thì không mở phiên", () => {
    expect(setup(null).api.open).not.toHaveBeenCalled();
  });

  it("đọc lại: lấy bản đang có trên máy chủ rồi mới làm mới, và hiện kết quả", async () => {
    const { api, result } = setup("a");
    await waitFor(() => expect(result.current.query.data?.version).toBe(1));
    act(() => result.current.reload.mutate("s"));
    await waitFor(() => expect(result.current.query.data?.version).toBe(5));
    expect(api.refresh).toHaveBeenCalledWith("s", 4);
    expect(api.open).toHaveBeenCalledTimes(1);
  });
});
