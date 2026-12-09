import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useV2InvalidateQueries } from "./useV2InvalidateQueries";

describe("useV2InvalidateQueries", () => {
  it("làm mới mọi khóa đã khai báo", () => {
    const client = new QueryClient();
    const spy = vi.spyOn(client, "invalidateQueries");
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(
      () => useV2InvalidateQueries(["a", "stats"], ["b"]),
      { wrapper },
    );

    result.current();

    expect(spy).toHaveBeenCalledWith({ queryKey: ["a", "stats"] });
    expect(spy).toHaveBeenCalledWith({ queryKey: ["b"] });
  });
});
