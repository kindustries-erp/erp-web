import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { useChartAccountDrawer } from "./ChartAccountDrawer.hook";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  accountOptions: vi.fn(),
}));

vi.mock("../api/chartAccountsApi", () => ({ chartAccountsV2Api: api }));

const option = (id: string, accountCode: string) => ({
  id,
  accountCode,
  accountName: `TK ${accountCode}`,
  accountType: "EXPENSE",
  parentId: null,
  isActive: true,
});

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

const render = (recordId: string | null) =>
  renderHook(
    () =>
      useChartAccountDrawer({
        open: true,
        recordId,
        mode: "edit",
        canUpdate: true,
        onClose: vi.fn(),
      }),
    { wrapper },
  );

describe("useChartAccountDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2ToastStore.setState({ toasts: [] });
    api.accountOptions.mockResolvedValue([
      option("a1", "6421"),
      option("p", "642"),
    ]);
    api.get.mockResolvedValue({
      id: "a1",
      accountCode: "6421",
      accountName: "TK 6421",
      accountType: "EXPENSE",
      parentId: "p",
      isActive: true,
    });
  });

  it("nạp bản ghi, loại chính nó khỏi danh sách tài khoản mẹ", async () => {
    const { result } = render("a1");
    await waitFor(() =>
      expect(result.current.parentLabel).toBe("642 — TK 642"),
    );
    expect(result.current.parentOptions.map((o) => o.id)).toEqual(["p"]);
  });

  it("không gọi API khi thiếu trường bắt buộc", () => {
    const { result } = render(null);
    act(() => result.current.submit());
    expect(result.current.errorField).toBe("accountCode");
    expect(api.create).not.toHaveBeenCalled();
  });

  it("hiện nguyên văn lỗi trùng mã từ API", async () => {
    api.create.mockRejectedValue({
      response: {
        status: 409,
        data: { message: "Số tài khoản 642 đã tồn tại" },
      },
    });
    const { result } = render(null);
    act(() => {
      result.current.setField("accountCode", "642");
      result.current.setField("accountName", "Chi phí");
      result.current.setField("accountType", "EXPENSE");
    });
    act(() => result.current.submit());
    await waitFor(() =>
      expect(useV2ToastStore.getState().toasts[0]?.description).toBe(
        "Số tài khoản 642 đã tồn tại",
      ),
    );
  });
});
