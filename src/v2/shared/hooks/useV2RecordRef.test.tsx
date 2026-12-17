import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2RecordRef } from "./useV2RecordRef";

const ID = "13761f5c-c721-47c7-8194-dc8f782a80b4";

const setup = (fetchByCode = vi.fn().mockResolvedValue({ id: ID })) => {
  const client = new QueryClient();
  const view = renderHook(
    () => useV2RecordRef({ resource: "x", fetchByCode }),
    {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );
  return { ...view, fetchByCode };
};

describe("useV2RecordRef", () => {
  beforeEach(() => window.history.replaceState(null, "", "/x"));

  it("đổi id thành số trên URL mà không phải tra lại", () => {
    window.history.replaceState(null, "", `/x?open=${ID}`);
    const { result, fetchByCode } = setup();
    expect(result.current.id).toBe(ID);
    act(() => result.current.showCode(ID, "PT-1"));
    expect(window.location.search).toBe("?open=PT-1");
    expect(result.current.id).toBe(ID);
    expect(fetchByCode).not.toHaveBeenCalled();
  });

  it("link dạng số thì tra ra id", async () => {
    window.history.replaceState(null, "", "/x?open=PT-1");
    const { result, fetchByCode } = setup();
    await waitFor(() => expect(result.current.id).toBe(ID));
    expect(fetchByCode).toHaveBeenCalledWith("PT-1");
  });

  it("không đụng URL đang trỏ bản ghi khác", () => {
    window.history.replaceState(null, "", "/x?open=other");
    const { result } = setup(vi.fn().mockRejectedValue(new Error("404")));
    act(() => result.current.showCode(ID, "PT-1"));
    expect(window.location.search).toBe("?open=other");
  });
});
