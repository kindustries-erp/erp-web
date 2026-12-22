import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  GarageCustomerType,
  type GarageCustomerRecord,
} from "../domain/garageCustomer";
import { useCustomerNameSearch } from "./useCustomerNameSearch";

const customer = {
  id: "g1",
  code: "KHG-0001",
  name: "Công ty An",
  phone: "84912345678",
} as GarageCustomerRecord;

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

describe("useCustomerNameSearch", () => {
  it("dưới 2 ký tự thì không gọi API", async () => {
    const api = { suggest: vi.fn() };
    const { result } = renderHook(() => useCustomerNameSearch(" c ", { api }), {
      wrapper,
    });
    await new Promise((r) => setTimeout(r, 350));
    expect(api.suggest).not.toHaveBeenCalled();
    expect(result.current.suggestions).toEqual([]);
  });

  it("từ 2 ký tự thì gợi ý theo tên đã gõ (bỏ khoảng trắng hai đầu)", async () => {
    const api = { suggest: vi.fn().mockResolvedValue([customer]) };
    const { result } = renderHook(
      () => useCustomerNameSearch(" công ", { api }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.suggestions).toEqual([customer]));
    expect(api.suggest).toHaveBeenCalledWith("công");
  });

  it("có customerType thì gửi kèm loại khách khi gợi ý", async () => {
    const api = { suggest: vi.fn().mockResolvedValue([customer]) };
    const { result } = renderHook(
      () =>
        useCustomerNameSearch("bảo việt", {
          api,
          customerType: GarageCustomerType.INSURER,
        }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.suggestions).toEqual([customer]));
    expect(api.suggest).toHaveBeenCalledWith(
      "bảo việt",
      20,
      GarageCustomerType.INSURER,
    );
  });

  it("có customerType mà chưa gõ vẫn liệt kê khách loại đó", async () => {
    const api = { suggest: vi.fn().mockResolvedValue([customer]) };
    const { result } = renderHook(
      () =>
        useCustomerNameSearch("", {
          api,
          customerType: GarageCustomerType.INSURER,
        }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.suggestions).toEqual([customer]));
    expect(api.suggest).toHaveBeenCalledWith(
      "",
      20,
      GarageCustomerType.INSURER,
    );
  });

  it("enabled = false thì không gọi API", async () => {
    const api = { suggest: vi.fn() };
    renderHook(
      () => useCustomerNameSearch("công ty", { api, enabled: false }),
      {
        wrapper,
      },
    );
    await new Promise((r) => setTimeout(r, 350));
    expect(api.suggest).not.toHaveBeenCalled();
  });
});
