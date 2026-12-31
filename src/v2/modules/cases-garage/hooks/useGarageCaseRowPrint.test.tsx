import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { GarageCasePrintKind } from "@/v2/core/cases-garage";
import {
  caseDetail,
  caseLine,
} from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { vatRateSettingsApi } from "@/v2/modules/vat-rate-settings/api/vatRateSettingsApi";
import { casesApi } from "../api/casesApi";
import { useGarageCaseRowPrint } from "./useGarageCaseRowPrint";

const handlePrint = vi.hoisted(() => vi.fn());
vi.mock("react-to-print", () => ({ useReactToPrint: () => handlePrint }));
vi.mock("@/v2/modules/vat-rate-settings/api/vatRateSettingsApi", () => ({
  vatRateSettingsApi: { list: vi.fn() },
}));
vi.mock("../api/casesApi", () => ({ casesApi: { detail: vi.fn() } }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));

const PROFIT = GarageCasePrintKind.EXPECTED_PROFIT;
const showToast = vi.fn();
const recordWith = (partsCost: number | null) =>
  caseDetail({
    id: "case-1",
    services: [caseLine({ id: "a", productTypeCode: "PT", partsCost })],
  });

const printRow = async (kind: GarageCasePrintKind) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const { result } = renderHook(() => useGarageCaseRowPrint(), {
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  await act(() => result.current.printRow({ id: "case-1" } as never, kind));
  return result.current.printer;
};

beforeEach(() => {
  handlePrint.mockReset();
  vi.mocked(vatRateSettingsApi.list).mockResolvedValue([
    { id: "a", rate: 8, effectiveFrom: "2025-07-01" },
    { id: "b", rate: 10, effectiveFrom: "2027-01-01" },
  ]);
  showToast.mockReset();
  useV2ToastStore.setState({ showToast } as never);
  vi.mocked(useV2HasPermission).mockReturnValue(true);
  window.history.replaceState(null, "", "/cases-garage?tab=cases");
});

describe("useGarageCaseRowPrint", () => {
  it("thiếu giá vốn: in Lợi nhuận dự kiến thì mở phiếu kèm modal nhập, không in", async () => {
    vi.mocked(casesApi.detail).mockResolvedValue(recordWith(null));
    await printRow(PROFIT);
    expect(handlePrint).not.toHaveBeenCalled();
    expect(window.location.search).toBe(
      "?tab=cases&open=case-1&openMode=profit",
    );
  });

  it("thiếu giá vốn mà không có quyền sửa: chỉ báo, không mở phiếu", async () => {
    vi.mocked(useV2HasPermission).mockReturnValue(false);
    vi.mocked(casesApi.detail).mockResolvedValue(recordWith(null));
    await printRow(PROFIT);
    expect(handlePrint).not.toHaveBeenCalled();
    expect(window.location.search).toBe("?tab=cases");
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("bản in nhận thuế suất đang cài theo ngày hoàn thành; chưa tải được mức thuế thì không in", async () => {
    vi.mocked(casesApi.detail).mockResolvedValue({
      ...recordWith(0),
      completedAt: "2027-01-05T03:00:00Z",
    });
    const printer = await printRow(GarageCasePrintKind.REPAIR_QUOTE);
    expect(printer.record?.defaultVatRate).toBe(10);
    handlePrint.mockReset();
    vi.mocked(vatRateSettingsApi.list).mockRejectedValue(new Error("lỗi"));
    await printRow(GarageCasePrintKind.REPAIR_QUOTE);
    expect(handlePrint).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("đủ giá vốn, hoặc in báo giá thì in thẳng", async () => {
    vi.mocked(casesApi.detail).mockResolvedValue(recordWith(0));
    await printRow(PROFIT);
    expect(handlePrint).toHaveBeenCalledTimes(1);
    vi.mocked(casesApi.detail).mockResolvedValue(recordWith(null));
    await printRow(GarageCasePrintKind.REPAIR_QUOTE);
    expect(handlePrint).toHaveBeenCalledTimes(2);
  });
});
