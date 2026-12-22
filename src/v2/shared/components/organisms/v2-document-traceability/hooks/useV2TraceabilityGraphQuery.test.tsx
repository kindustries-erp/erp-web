import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import { useV2TraceabilityGraphQuery } from "./useV2TraceabilityGraphQuery";

/** Cùng mặc định với app: mở lại component thì không tự tải lại. */
function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { refetchOnMount: false, retry: false } },
  });
  const fetchGraph = vi
    .fn()
    .mockResolvedValue({ rootId: "t1", nodes: [], edges: [] });
  const mount = () =>
    renderHook(
      () =>
        useV2TraceabilityGraphQuery({
          rootId: "t1",
          fetchGraph,
          enabled: true,
        }),
      {
        wrapper: ({ children }: { children: React.ReactNode }) => (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      },
    );
  return { client, fetchGraph, mount };
}

describe("useV2TraceabilityGraphQuery", () => {
  it("cấn trừ lúc tab sơ đồ đang đóng thì mở lại phải tải lại", async () => {
    const { client, fetchGraph, mount } = setup();
    const first = mount();
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();

    await client.invalidateQueries({ queryKey: v2TraceabilityKeys.all });
    mount();

    await waitFor(() => expect(fetchGraph).toHaveBeenCalledTimes(2));
  });

  it("không có thay đổi thì mở lại dùng cache", async () => {
    const { fetchGraph, mount } = setup();
    const first = mount();
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    first.unmount();

    const again = mount();
    expect(again.result.current.isSuccess).toBe(true);
    expect(again.result.current.isFetching).toBe(false);
    expect(fetchGraph).toHaveBeenCalledTimes(1);
  });
});
