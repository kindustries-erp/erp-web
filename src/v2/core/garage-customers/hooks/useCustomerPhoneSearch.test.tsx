import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { GarageCustomerRecord } from "../domain/garageCustomer";
import { useCustomerPhoneSearch } from "./useCustomerPhoneSearch";

const customer = {
  id: "g1",
  code: "KHG-0001",
  name: "An",
  phone: "84912345678",
} as GarageCustomerRecord;

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

describe("useCustomerPhoneSearch", () => {
  it("dưới 3 số thì không gợi ý", async () => {
    const api = { suggest: vi.fn(), lookup: vi.fn() };
    const { result } = renderHook(() => useCustomerPhoneSearch("91", api), {
      wrapper,
    });
    await new Promise((r) => setTimeout(r, 350));
    expect(api.suggest).not.toHaveBeenCalled();
    expect(result.current.suggestions).toEqual([]);
  });

  it("từ 3 số thì gợi ý theo phần đã gõ", async () => {
    const api = {
      suggest: vi.fn().mockResolvedValue([customer]),
      lookup: vi.fn(),
    };
    const { result } = renderHook(() => useCustomerPhoneSearch("912", api), {
      wrapper,
    });
    await waitFor(() => expect(result.current.suggestions).toEqual([customer]));
    expect(api.suggest).toHaveBeenCalledWith("912");
    expect(api.lookup).not.toHaveBeenCalled();
  });

  it("đủ 9 số thì tra đúng số dạng 84…", async () => {
    const api = {
      suggest: vi.fn().mockResolvedValue([]),
      lookup: vi.fn().mockResolvedValue(null),
    };
    const { result } = renderHook(
      () => useCustomerPhoneSearch("912345678", api),
      {
        wrapper,
      },
    );
    await waitFor(() => expect(result.current.match).toBeNull());
    expect(api.lookup).toHaveBeenCalledWith("84912345678");
  });
});
