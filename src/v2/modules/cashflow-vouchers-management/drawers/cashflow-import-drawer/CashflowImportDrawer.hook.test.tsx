import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

const importMutate = vi.hoisted(() => vi.fn());
const rollbackMutate = vi.hoisted(() => vi.fn());
const showToast = vi.hoisted(() => vi.fn());
vi.mock("../../api/mutations/useCashflowManagementMutations", () => ({
  useCashflowManagementMutations: () => ({
    importStatement: { mutateAsync: importMutate, isPending: false },
    rollbackBatch: { mutateAsync: rollbackMutate, isPending: false },
  }),
}));
vi.mock("../../api/queries/useCashflowManagementQueries", () => ({
  useCashflowAccountRowsQuery: () => ({
    isFetching: false,
    data: [
      {
        id: "acc1",
        bankCode: "VCB",
        accountNumber: "1",
        accountName: "A",
        branchId: "br1",
      },
      { id: "acc2", bankCode: "BIDV", accountNumber: "2", accountName: "B" },
    ],
  }),
}));
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: (
    selector: (s: { showToast: typeof showToast }) => unknown,
  ) => selector({ showToast }),
}));

import { useCashflowImportDrawer } from "./CashflowImportDrawer.hook";

const file = (name: string) => new File(["x"], name, { type: "text/csv" });
const setup = (onClose = vi.fn(), defaultAccountId: string | null = "acc1") =>
  renderHook(() =>
    useCashflowImportDrawer({
      open: true,
      sourceType: "BANK",
      defaultAccountId,
      onClose,
    }),
  );

describe("useCashflowImportDrawer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chưa có tệp thì không import", async () => {
    const { result } = setup();
    expect(result.current.canSubmit).toBe(false);
    await act(() => result.current.submit());
    expect(importMutate).not.toHaveBeenCalled();
  });

  it("import gửi tài khoản, chi nhánh của tài khoản và giữ kết quả", async () => {
    importMutate.mockResolvedValueOnce({
      success: true,
      count: 3,
      updatedCount: 0,
      skippedCount: 1,
      importBatchId: "b1",
    });
    const { result } = setup();
    act(() => result.current.addFiles([file("a.csv")]));
    await act(() => result.current.submit());
    expect(importMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceType: "BANK",
        bankAccountId: "acc1",
        cashBookId: undefined,
        branchId: "br1",
      }),
    );
    expect(result.current.result?.importBatchId).toBe("b1");
    expect(result.current.files).toHaveLength(0);
  });

  it("sao kê ngân hàng không có template mẫu", () => {
    const { result } = setup();
    expect(result.current.showTemplate).toBe(false);
  });

  it("import lỗi thì báo lỗi và giữ tệp", async () => {
    importMutate.mockRejectedValueOnce(new Error("400"));
    const { result } = setup();
    act(() => result.current.addFiles([file("a.csv")]));
    await act(() => result.current.submit());
    expect(result.current.result).toBeNull();
    expect(result.current.files).toHaveLength(1);
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("hoàn tác lô thành công thì đóng drawer", async () => {
    importMutate.mockResolvedValueOnce({
      success: true,
      count: 1,
      updatedCount: 0,
      skippedCount: 0,
      importBatchId: "b9",
    });
    rollbackMutate.mockResolvedValueOnce({ success: true, rolledBackCount: 1 });
    const onClose = vi.fn();
    const { result } = setup(onClose);
    act(() => result.current.addFiles([file("a.csv")]));
    await act(() => result.current.submit());
    await act(() => result.current.rollback());
    expect(rollbackMutate).toHaveBeenCalledWith("b9");
    expect(onClose).toHaveBeenCalled();
  });

  it("hoàn tác lỗi (lô đã gắn HĐ) thì giữ drawer và hiện lỗi backend", async () => {
    importMutate.mockResolvedValueOnce({
      success: true,
      count: 1,
      updatedCount: 0,
      skippedCount: 0,
      importBatchId: "b9",
    });
    rollbackMutate.mockRejectedValueOnce(new Error("linked"));
    const onClose = vi.fn();
    const { result } = setup(onClose);
    act(() => result.current.addFiles([file("a.csv")]));
    await act(() => result.current.submit());
    await act(() => result.current.rollback());
    expect(onClose).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });
});
