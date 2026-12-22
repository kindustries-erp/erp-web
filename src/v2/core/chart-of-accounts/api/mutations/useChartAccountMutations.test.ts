import { createElement, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  refreshChartAccounts,
  useGenerateChildAccountsMutation,
} from "./useChartAccountMutations";

const api = vi.hoisted(() => ({ generateChildren: vi.fn() }));
vi.mock("../chartAccountsApi", () => ({ chartAccountsV2Api: api }));

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("refreshChartAccounts", () => {
  it("làm mới cả cache của các ô chọn tài khoản, không đụng khóa khác", async () => {
    const client = new QueryClient();
    const keys = [
      ["v2-chart-of-accounts", "options"],
      ["chart-of-accounts"],
      ["chart-of-accounts-combobox", true],
      ["chartOfAccounts-flat"],
      ["branches"],
    ];
    keys.forEach((key) => client.setQueryData(key, []));
    await refreshChartAccounts(client);
    expect(keys.map((key) => client.getQueryState(key)?.isInvalidated)).toEqual(
      [true, true, true, true, false],
    );
  });
});

describe("useGenerateChildAccountsMutation", () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client }, children);

  beforeEach(() => {
    vi.clearAllMocks();
    useV2ToastStore.setState({ toasts: [] });
  });

  it("thành công: làm mới danh sách, báo số tạo mới và số đã có", async () => {
    api.generateChildren.mockResolvedValue({
      items: [],
      created: 12,
      skippedExisting: 4,
    });
    client.setQueryData(["v2-chart-of-accounts", "list"], []);
    const onDone = vi.fn();
    const { result } = renderHook(
      () => useGenerateChildAccountsMutation(t, onDone),
      { wrapper },
    );
    act(() => result.current.mutate("a1"));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(api.generateChildren).toHaveBeenCalledWith("a1");
    expect(
      client.getQueryState(["v2-chart-of-accounts", "list"])?.isInvalidated,
    ).toBe(true);
    expect(useV2ToastStore.getState().toasts[0]?.description).toBe(
      "Tạo mới 12, đã có sẵn 4",
    );
  });

  it("lỗi: hiện nguyên văn thông báo từ API, không đóng hộp xác nhận", async () => {
    api.generateChildren.mockRejectedValue({
      response: {
        status: 400,
        data: { message: "Chi nhánh chưa có mã số: LVL" },
      },
    });
    const onDone = vi.fn();
    const { result } = renderHook(
      () => useGenerateChildAccountsMutation(t, onDone),
      { wrapper },
    );
    act(() => result.current.mutate("a1"));
    await waitFor(() =>
      expect(useV2ToastStore.getState().toasts[0]?.description).toBe(
        "Chi nhánh chưa có mã số: LVL",
      ),
    );
    expect(onDone).not.toHaveBeenCalled();
  });
});
