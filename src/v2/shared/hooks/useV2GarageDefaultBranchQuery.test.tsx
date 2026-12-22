import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { useV2GarageDefaultBranchQuery } from "./useV2GarageDefaultBranchQuery";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn() },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

describe("useV2GarageDefaultBranchQuery", () => {
  it("đọc chi nhánh mặc định từ server", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValue({
      data: { id: "pq", name: "Phổ Quang" },
    });
    const { result } = renderHook(() => useV2GarageDefaultBranchQuery(), {
      wrapper,
    });
    await waitFor(() => expect(result.current.data?.id).toBe("pq"));
    expect(v2HttpClient.get).toHaveBeenCalledWith(
      "/api/v2/branches/garage-default",
    );
  });
});
