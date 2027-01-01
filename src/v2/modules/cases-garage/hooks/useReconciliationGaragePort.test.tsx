import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { reconciliationGarageApi } from "../api/reconciliationGarageApi";
import {
  GARAGE_RECON_TEXT_SCOPE,
  toGarageReconDiff,
  useReconciliationGaragePort,
} from "./useReconciliationGaragePort";

vi.mock("../api/reconciliationGarageApi", () => ({
  reconciliationGarageApi: {
    apply: vi.fn(),
    history: vi.fn(),
    downloadFile: vi.fn(),
    downloadResult: vi.fn(),
    discard: vi.fn(),
    revert: vi.fn(),
  },
}));
vi.mock("@/v2/core/export-jobs", () => ({ saveBlob: vi.fn() }));
import { saveBlob } from "@/v2/core/export-jobs";

const api = vi.mocked(reconciliationGarageApi);

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

beforeEach(() => vi.clearAllMocks());

describe("useReconciliationGaragePort", () => {
  it("một PDV: lịch sử lọc theo phiếu, có textScope", async () => {
    const { result } = renderHook(
      () => useReconciliationGaragePort({ caseId: "c1" }),
      { wrapper },
    );
    expect(result.current.textScope).toBe(GARAGE_RECON_TEXT_SCOPE);
    await result.current.history(1);
    expect(api.history).toHaveBeenCalledWith(1, "c1");
  });

  it("kết quả kiểm tra đổi sang dạng core, dòng tạo phiếu chọn được", () => {
    const diff = toGarageReconDiff(
      {
        batchId: "b",
        errors: [],
        changes: [
          {
            id: "x",
            kind: "CREATE",
            groupId: "c1",
            entityId: null,
            field: null,
            before: null,
            after: null,
            current: null,
            conflict: false,
            rowNumber: 3,
            fields: { type: "Chi", amount: "50000.00" },
            caseCode: "GR-PDV-9",
            voucherCode: null,
          },
        ],
      },
      (target) => target,
    );
    expect(diff.changes[0]).toMatchObject({
      entityCode: "GR-PDV-9",
      selectable: true,
    });
  });

  it("bỏ lô và tải file kết quả qua API riêng của lô", async () => {
    api.downloadResult.mockResolvedValue({
      blob: new Blob(["r"]),
      fileName: "a-ket-qua.xlsx",
    });
    api.discard.mockResolvedValue({
      data: { batchId: "b1", status: "DISCARDED" },
    } as never);
    const { result } = renderHook(() => useReconciliationGaragePort({}), {
      wrapper,
    });
    await result.current.discard!("b1");
    expect(api.discard).toHaveBeenCalledWith("b1");
    await result.current.downloadResult!({
      id: "b1",
      kind: "UPLOAD",
      status: "APPLIED",
      dateFrom: null,
      dateTo: null,
      fileName: "a.xlsx",
      changeCount: 1,
      actorName: null,
      createdAt: "2026-12-18T00:00:00Z",
    });
    expect(api.downloadResult).toHaveBeenCalledWith("b1");
    expect(saveBlob).toHaveBeenCalledWith(expect.any(Blob), "a-ket-qua.xlsx");
  });
});
