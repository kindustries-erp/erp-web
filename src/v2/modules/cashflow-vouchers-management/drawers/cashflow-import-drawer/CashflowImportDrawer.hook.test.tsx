import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

const previewMutate = vi.hoisted(() => vi.fn());
const importMutate = vi.hoisted(() => vi.fn());
const rollbackMutate = vi.hoisted(() => vi.fn());
const showToast = vi.hoisted(() => vi.fn());
vi.mock("../../api/mutations/useCashflowManagementMutations", () => ({
  useCashflowManagementMutations: () => ({
    previewImport: { mutateAsync: previewMutate, isPending: false },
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

import { previewFixture } from "../../components/organisms/cashflow-import-preview/CashflowImportPreview.fixtures";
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
  beforeEach(() => {
    vi.clearAllMocks();
    previewMutate.mockResolvedValue(previewFixture());
  });

  it("chưa có tệp hoặc chưa kiểm tra thì không import", async () => {
    const { result } = setup();
    expect(result.current.canSubmit).toBe(false);
    await act(() => result.current.check());
    expect(previewMutate).not.toHaveBeenCalled();
    act(() => result.current.addFiles([file("a.csv")]));
    expect(result.current.canSubmit).toBe(false);
    await act(() => result.current.submit());
    expect(importMutate).not.toHaveBeenCalled();
  });

  it("mặc định bỏ qua dòng nghi trùng; chọn thì ghi cả dòng đó", async () => {
    importMutate.mockResolvedValue({
      success: true,
      count: 1,
      importBatchId: "b",
    });
    const { result } = setup();
    act(() => result.current.addFiles([file("a.csv")]));
    await act(() => result.current.check());
    expect(result.current.importCount).toBe(2);
    act(() => result.current.toggleInclude("REF_3"));
    expect(result.current.importCount).toBe(3);
    act(() => result.current.toggleInclude("REF_3"));
    await act(() => result.current.submit());
    expect(importMutate).toHaveBeenCalledWith(
      expect.objectContaining({ skipKeys: ["REF_3"] }),
    );
  });

  it("file có dòng lỗi thì không cho import", async () => {
    const base = previewFixture();
    previewMutate.mockResolvedValue({
      ...base,
      summary: { ...base.summary, errorCount: 1 },
    });
    const { result } = setup();
    act(() => result.current.addFiles([file("a.csv")]));
    await act(() => result.current.check());
    expect(result.current.preview).not.toBeNull();
    expect(result.current.canSubmit).toBe(false);
  });

  it("đổi tệp hoặc tài khoản thì phải kiểm tra lại", async () => {
    const { result } = setup();
    for (const change of [
      () => result.current.addFiles([file("b.csv")]),
      () => result.current.removeFile(1),
      () => result.current.setAccountId("acc2"),
    ]) {
      act(() => result.current.addFiles([file("a.csv")]));
      await act(() => result.current.check());
      expect(result.current.canSubmit).toBe(true);
      act(change);
      expect(result.current.preview).toBeNull();
      expect(result.current.canSubmit).toBe(false);
    }
  });

  it("kết quả kiểm tra về sau khi đã đổi tệp thì bỏ", async () => {
    let resolve!: (v: unknown) => void;
    previewMutate.mockReturnValue(new Promise((r) => (resolve = r)));
    const { result } = setup();
    act(() => result.current.addFiles([file("a.csv")]));
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.check();
    });
    act(() => result.current.addFiles([file("b.csv")]));
    await act(async () => {
      resolve(previewFixture());
      await pending;
    });
    expect(result.current.preview).toBeNull();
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
    await act(() => result.current.check());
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

  it("import lỗi thì báo lỗi và giữ tệp", async () => {
    importMutate.mockRejectedValueOnce(new Error("400"));
    const { result } = setup();
    act(() => result.current.addFiles([file("a.csv")]));
    await act(() => result.current.check());
    await act(() => result.current.submit());
    expect(result.current.result).toBeNull();
    expect(result.current.files).toHaveLength(1);
    expect(result.current.preview).toBeNull();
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
    await act(() => result.current.check());
    await act(() => result.current.submit());
    await act(() => result.current.rollback());
    expect(rollbackMutate).toHaveBeenCalledWith("b9");
    expect(onClose).toHaveBeenCalled();
  });

  it("hoàn tác ở tab Lịch sử hoặc đổi tài khoản thì bỏ kết quả lô vừa nhập", async () => {
    importMutate.mockResolvedValue({
      success: true,
      count: 1,
      updatedCount: 0,
      skippedCount: 0,
      importBatchId: "b9",
    });
    const { result } = setup();
    const importOnce = async () => {
      act(() => result.current.addFiles([file("a.csv")]));
      await act(() => result.current.check());
      await act(() => result.current.submit());
    };
    await importOnce();
    act(() => result.current.forgetBatch("lo-khac"));
    expect(result.current.result).not.toBeNull();
    act(() => result.current.forgetBatch("b9"));
    expect(result.current.result).toBeNull();
    await importOnce();
    act(() => result.current.setAccountId("acc2"));
    expect(result.current.result).toBeNull();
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
    await act(() => result.current.check());
    await act(() => result.current.submit());
    await act(() => result.current.rollback());
    expect(onClose).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });
});
