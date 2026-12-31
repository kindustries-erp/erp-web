import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { GarageCaseDetail } from "@/v2/core/cases-garage";
import { useGarageCaseVatRecord } from "./useGarageCaseVatRecord";

vi.mock("@/v2/modules/vat-rate-settings/api/vatRateSettingsApi", () => ({
  vatRateSettingsApi: {
    list: async () => [
      { id: "a", rate: 8, effectiveFrom: "2025-07-01" },
      { id: "b", rate: 10, effectiveFrom: "2027-01-01" },
    ],
  },
}));

const client = new QueryClient();
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);
const record = { completedAt: "2026-12-20T03:00:00Z" } as GarageCaseDetail;

describe("useGarageCaseVatRecord", () => {
  it("theo ngày hoàn thành đã lưu, đang nhập ngày khác thì theo ngày đó", async () => {
    const { result, rerender } = renderHook(
      ({ day }: { day?: string }) => useGarageCaseVatRecord(record, day),
      { wrapper, initialProps: {} as { day?: string } },
    );
    await waitFor(() => expect(result.current.defaultVatRate).toBe(8));
    rerender({ day: "2027-01-05T03:00:00Z" });
    expect(result.current.defaultVatRate).toBe(10);
  });
});
