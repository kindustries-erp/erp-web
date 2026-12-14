import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { updateTransaction, unpostTransaction, linkInvoice, removeInvoice } =
  vi.hoisted(() => ({
    updateTransaction: vi.fn(),
    unpostTransaction: vi.fn(),
    linkInvoice: vi.fn(),
    removeInvoice: vi.fn(),
  }));

vi.mock("../cashTransactionApi", () => ({
  cashTransactionApi: {
    updateTransaction,
    unpostTransaction,
    linkInvoice,
    removeInvoice,
  },
}));

import { useSaveCashTransactionMutation } from "./useSaveCashTransactionMutation";

const makeClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  return { client, invalidate };
};

const wrapperFor = (client: QueryClient) =>
  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
  };

describe("useSaveCashTransactionMutation", () => {
  beforeEach(() => {
    [updateTransaction, unpostTransaction].forEach((fn) => fn.mockReset());
  });

  it("không có thay đổi và không hạch toán thì không gọi API", async () => {
    const { client } = makeClient();
    const { result } = renderHook(() => useSaveCashTransactionMutation(), {
      wrapper: wrapperFor(client),
    });
    await act(() =>
      result.current.mutateAsync({
        transactionId: "t1",
        infoPatch: null,
        accounting: { mode: "SKIP" },
      }),
    );
    expect(updateTransaction).not.toHaveBeenCalled();
    expect(unpostTransaction).not.toHaveBeenCalled();
  });

  it("lưu thông tin trước, rồi mới gỡ bút toán", async () => {
    updateTransaction.mockResolvedValue({});
    unpostTransaction.mockResolvedValue({ id: "t1" });
    const { client } = makeClient();
    const { result } = renderHook(() => useSaveCashTransactionMutation(), {
      wrapper: wrapperFor(client),
    });
    await act(() =>
      result.current.mutateAsync({
        transactionId: "t1",
        infoPatch: { note: "mới" },
        accounting: { mode: "UNPOST" },
      }),
    );
    expect(updateTransaction.mock.invocationCallOrder[0]).toBeLessThan(
      unpostTransaction.mock.invocationCallOrder[0],
    );
  });

  it("lỗi cập nhật thông tin mang step UPDATE_INFO và không hạch toán", async () => {
    updateTransaction.mockRejectedValue({
      response: { data: { message: "Sai chi nhánh" } },
    });
    const { client } = makeClient();
    const { result } = renderHook(() => useSaveCashTransactionMutation(), {
      wrapper: wrapperFor(client),
    });
    await act(async () => {
      await result.current
        .mutateAsync({
          transactionId: "t1",
          infoPatch: { note: "x" },
          accounting: { mode: "UNPOST" },
        })
        .catch(() => undefined);
    });
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.error).toMatchObject({
      step: "UPDATE_INFO",
      serverMessage: "Sai chi nhánh",
    });
    expect(unpostTransaction).not.toHaveBeenCalled();
  });

  it("thông tin đã lưu nhưng gỡ bút toán lỗi thì mang step UNPOST", async () => {
    updateTransaction.mockResolvedValue({});
    unpostTransaction.mockRejectedValue(new Error("Kỳ đã khóa"));
    const { client } = makeClient();
    const { result } = renderHook(() => useSaveCashTransactionMutation(), {
      wrapper: wrapperFor(client),
    });
    await act(async () => {
      await result.current
        .mutateAsync({
          transactionId: "t1",
          infoPatch: { note: "x" },
          accounting: { mode: "UNPOST" },
        })
        .catch(() => undefined);
    });
    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.error).toMatchObject({
      step: "UNPOST",
      serverMessage: "Kỳ đã khóa",
    });
  });

  it("bỏ hạch toán gọi unpost và làm mới chi tiết sau khi xong", async () => {
    unpostTransaction.mockResolvedValue({});
    const { client, invalidate } = makeClient();
    const { result } = renderHook(() => useSaveCashTransactionMutation(), {
      wrapper: wrapperFor(client),
    });
    await act(() =>
      result.current.mutateAsync({
        transactionId: "t1",
        infoPatch: null,
        accounting: { mode: "UNPOST" },
      }),
    );
    expect(unpostTransaction).toHaveBeenCalledWith("t1");
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ["bank-transaction", "t1"],
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ["bank-transactions"],
    });
  });
});
