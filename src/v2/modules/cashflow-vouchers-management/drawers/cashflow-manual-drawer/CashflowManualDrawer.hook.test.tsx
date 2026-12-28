import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

const mutateAsync = vi.hoisted(() => vi.fn());
const showToast = vi.hoisted(() => vi.fn());
const upload = vi.hoisted(() => vi.fn());
vi.mock("../../api/cashflowManagementFilesApi", () => ({
  CASHFLOW_MANAGEMENT_MAX_FILES: 3,
  cashflowManagementFilesApi: (id: string) => ({
    upload: (files: File[]) => upload(id, files),
  }),
}));
vi.mock("../../api/mutations/useCashflowManagementMutations", () => ({
  useCashflowManagementMutations: () => ({
    createManual: { mutateAsync, isPending: false },
  }),
}));
vi.mock("../../api/queries/useCashflowManagementQueries", () => ({
  useCashflowAccountOptionsQuery: () => ({
    data: [{ value: "acc1", label: "BIDV 123" }],
    isFetching: false,
  }),
}));
vi.mock("../../api/queries/useCashflowBranchOptionsQuery", () => ({
  useCashflowBranchOptionsQuery: () => ({ data: [] }),
}));
vi.mock("@/v2/shared/stores/useV2ToastStore", () => ({
  useV2ToastStore: (
    selector: (s: { showToast: typeof showToast }) => unknown,
  ) => selector({ showToast }),
}));

import { useCashflowManualDrawer } from "./CashflowManualDrawer.hook";

const setup = (onClose = vi.fn()) =>
  renderHook(() =>
    useCashflowManualDrawer({
      open: true,
      sourceType: "BANK",
      defaultAccountId: "acc1",
      onClose,
    }),
  );

describe("useCashflowManualDrawer", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mở ra với tài khoản mặc định, thời điểm hiện tại và chưa dirty", () => {
    const { result } = setup();
    expect(result.current.form.accountId).toBe("acc1");
    expect(result.current.form.transactedAt).not.toBe("");
    expect(result.current.dirty).toBe(false);
  });

  it("thiếu số tiền thì báo lỗi, không gọi API", async () => {
    const { result } = setup();
    await act(() => result.current.submit());
    expect(result.current.errorField).toBe("amount");
    expect(mutateAsync).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("hợp lệ thì gửi payload BANK rồi đóng drawer", async () => {
    mutateAsync.mockResolvedValueOnce({ id: "v1" });
    const onClose = vi.fn();
    const { result } = setup(onClose);
    act(() => result.current.change({ amount: 7000, direction: "OUT" }));
    expect(result.current.dirty).toBe(true);
    await act(() => result.current.submit());
    expect(mutateAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        sourceType: "BANK",
        bankAccountId: "acc1",
        direction: "OUT",
        amount: 7000,
      }),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it("API lỗi thì giữ drawer mở và báo lỗi", async () => {
    mutateAsync.mockRejectedValueOnce(new Error("400"));
    const onClose = vi.fn();
    const { result } = setup(onClose);
    act(() => result.current.change({ amount: 100 }));
    await act(() => result.current.submit());
    expect(onClose).not.toHaveBeenCalled();
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "destructive" }),
    );
  });

  it("tệp chọn trước tải lên sau khi có id; tải lỗi thì vẫn đóng và cảnh báo", async () => {
    mutateAsync.mockResolvedValue({ id: "v1" });
    upload.mockRejectedValueOnce(new Error("500"));
    const onClose = vi.fn();
    const { result } = setup(onClose);
    const file = new File(["x"], "a.pdf");
    act(() => result.current.change({ amount: 100 }));
    act(() => result.current.addPendingFiles([file]));
    expect(result.current.dirty).toBe(true);
    await act(() => result.current.submit());
    expect(upload).toHaveBeenCalledWith("v1", [file]);
    expect(showToast).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "warning" }),
    );
    expect(onClose).toHaveBeenCalled();
  });
});
