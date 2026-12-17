import type * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { caseDetail } from "@/v2/core/cases-garage/components/garage-case-quote/mocks/garageQuote.fixture";
import { caseProgressApi } from "../api/caseProgressApi";
import { useGarageCaseStatusChange } from "./useGarageCaseStatusChange";

let allowed = true;
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => allowed,
}));
vi.mock("../api/caseProgressApi", () => ({
  caseProgressApi: { updateStatus: vi.fn() },
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

describe("useGarageCaseStatusChange", () => {
  beforeEach(() => {
    allowed = true;
    vi.mocked(caseProgressApi.updateStatus).mockReset();
  });

  it("không quyền garage:update thì không có ô đổi trạng thái", () => {
    allowed = false;
    const { result } = renderHook(
      () => useGarageCaseStatusChange(caseDetail()),
      { wrapper },
    );
    expect(result.current.statusChange).toBeUndefined();
  });

  it("chưa tải phiếu thì không có ô đổi trạng thái", () => {
    const { result } = renderHook(() => useGarageCaseStatusChange(), {
      wrapper,
    });
    expect(result.current.statusChange).toBeUndefined();
  });

  it("đổi trạng thái gọi PATCH status theo id phiếu", async () => {
    vi.mocked(caseProgressApi.updateStatus).mockResolvedValue({} as never);
    const record = caseDetail({ origin: "NATIVE" });
    const { result } = renderHook(() => useGarageCaseStatusChange(record), {
      wrapper,
    });
    expect(result.current.statusChange?.status).toBe(record.status);
    act(() => result.current.statusChange!.onChange("CANCELLED"));
    await waitFor(() =>
      expect(caseProgressApi.updateStatus).toHaveBeenCalledWith(
        record.id,
        "CANCELLED",
        undefined,
        undefined,
      ),
    );
    expect(result.current.completionPrompt.open).toBe(false);
  });

  it("chọn Hoàn thành thì hỏi ghi chú trước; Hoàn thành gửi kèm ghi chú", async () => {
    vi.mocked(caseProgressApi.updateStatus).mockResolvedValue({} as never);
    const record = caseDetail({
      origin: "NATIVE",
      status: "IN_PROGRESS",
      completionNote: "Ghi chú cũ",
    });
    const { result } = renderHook(() => useGarageCaseStatusChange(record), {
      wrapper,
    });
    act(() => result.current.statusChange!.onChange("COMPLETED"));
    await waitFor(() =>
      expect(result.current.completionPrompt.open).toBe(true),
    );
    expect(result.current.completionPrompt.initialNote).toBe("Ghi chú cũ");
    expect(caseProgressApi.updateStatus).not.toHaveBeenCalled();
    act(() => result.current.completionPrompt.onConfirm("Thay má phanh"));
    await waitFor(() =>
      expect(caseProgressApi.updateStatus).toHaveBeenCalledWith(
        record.id,
        "COMPLETED",
        undefined,
        "Thay má phanh",
      ),
    );
  });

  it("Quay lại ở modal ghi chú thì không đổi trạng thái; để trống rồi Hoàn thành thì không gửi ghi chú", async () => {
    vi.mocked(caseProgressApi.updateStatus).mockResolvedValue({} as never);
    const record = caseDetail({ origin: "NATIVE", status: "IN_PROGRESS" });
    const { result } = renderHook(() => useGarageCaseStatusChange(record), {
      wrapper,
    });
    act(() => result.current.statusChange!.onChange("COMPLETED"));
    await waitFor(() =>
      expect(result.current.completionPrompt.open).toBe(true),
    );
    act(() => result.current.completionPrompt.onCancel());
    await waitFor(() =>
      expect(result.current.completionPrompt.open).toBe(false),
    );
    expect(caseProgressApi.updateStatus).not.toHaveBeenCalled();

    act(() => result.current.statusChange!.onChange("COMPLETED"));
    await waitFor(() =>
      expect(result.current.completionPrompt.open).toBe(true),
    );
    act(() => result.current.completionPrompt.onConfirm(undefined));
    await waitFor(() =>
      expect(caseProgressApi.updateStatus).toHaveBeenCalledWith(
        record.id,
        "COMPLETED",
        undefined,
        undefined,
      ),
    );
  });
});
