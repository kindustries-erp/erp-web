import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { PortalSyncResultDto } from "../../api/dtos/invoiceSync.dto";
import type {
  InvoiceSyncMutations,
  InvoiceSyncStream,
} from "./invoiceSyncDrawerV2.type";
import { useInvoiceGdtSync } from "./useInvoiceGdtSync";

const base: PortalSyncResultDto = {
  totalItemsFetched: 3,
  totalFromPortal: 3,
  pagesFetched: 1,
  imported: 2,
  skipped: 1,
  direction: "IN",
  errors: [],
  xmlDownloadQueued: 0,
};

function setup(response: PortalSyncResultDto) {
  const stream = {
    start: vi.fn(() => "run-1"),
    fail: vi.fn(),
    complete: vi.fn(),
  } as unknown as InvoiceSyncStream;
  const mutate = vi.fn((_vars, opts) => opts.onSuccess(response));
  const bulkMutate = vi.fn((_vars, opts) => opts.onSuccess({ count: 0 }));
  const mutations = {
    syncPortal: { mutate, isPending: false },
    bulkDownloadXml: { mutate: bulkMutate, isPending: false },
  } as unknown as InvoiceSyncMutations;
  const onStartError = vi.fn();
  const hook = renderHook(() =>
    useInvoiceGdtSync({
      stream,
      mutations,
      direction: "IN",
      dateFrom: "2026-12-17",
      dateTo: "2026-12-17",
      onStartError,
    }),
  );
  return { hook, mutate, bulkMutate, stream, onStartError };
}

describe("useInvoiceGdtSync", () => {
  it("gửi runId lấy từ stream trước khi gọi API", () => {
    const { hook, mutate, stream } = setup(base);
    act(() => hook.result.current.handleSync());
    expect(stream.start).toHaveBeenCalledWith("gdt-range");
    expect(mutate.mock.calls[0][0]).toMatchObject({
      direction: "IN",
      runId: "run-1",
    });
    expect(hook.result.current.result).toEqual(base);
  });

  it("lượt chạy nền (có note) không hiện kết quả số 0", () => {
    const { hook } = setup({ ...base, imported: 0, note: "đang chạy ngầm" });
    act(() => hook.result.current.handleSync());
    expect(hook.result.current.result).toBeNull();
  });

  it("tải lại XML không có HĐ nào thì đóng lượt (chống kẹt busy)", () => {
    const { hook, bulkMutate, stream } = setup(base);
    act(() => hook.result.current.handleBulkXml());
    expect(bulkMutate.mock.calls[0][0]).toEqual({
      direction: "IN",
      runId: "run-1",
    });
    expect(stream.complete).toHaveBeenCalledWith("run-1");
  });

  it("tải lại XML có HĐ chạy nền thì chờ sự kiện done", () => {
    const { hook, bulkMutate, stream } = setup(base);
    bulkMutate.mockImplementation((_vars, opts) =>
      opts.onSuccess({ count: 5 }),
    );
    act(() => hook.result.current.handleBulkXml());
    expect(stream.complete).not.toHaveBeenCalled();
  });

  it("gửi lỗi (vd 409 có lượt đang chạy) thì giao cho onStartError", () => {
    const { hook, mutate, bulkMutate, onStartError } = setup(base);
    const err = { response: { status: 409 } };
    mutate.mockImplementation((_vars, opts) => opts.onError(err));
    bulkMutate.mockImplementation((_vars, opts) => opts.onError(err));
    act(() => hook.result.current.handleSync());
    act(() => hook.result.current.handleBulkXml());
    expect(onStartError).toHaveBeenCalledTimes(2);
    expect(onStartError.mock.calls[0][0]).toBe(err);
  });
});
