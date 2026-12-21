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
  generateChildren: vi.fn(),
}));

vi.mock("@/v2/shared/api/v2BranchOptionsApi", () => ({
  v2BranchOptionsApi: {
    listBranchOptions: vi
      .fn()
      .mockResolvedValue([{ value: "pq", label: "PQ — Phổ Quang" }]),
  },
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

  it("tài khoản đã lưu bật tách thì sinh được tài khoản con", async () => {
    api.get.mockResolvedValue({
      id: "a1",
      accountCode: "156",
      accountName: "Hàng hóa",
      accountType: "ASSET",
      parentId: null,
      isActive: true,
      isSplit: true,
    });
    api.generateChildren.mockResolvedValue({
      items: [],
      created: 6,
      skippedExisting: 0,
    });
    const { result } = render("a1");
    await waitFor(() => expect(result.current.canGenerate).toBe(true));
    expect(result.current.splitLabel).toBe("Đã bật tách");
    act(() => result.current.setGenerateOpen(true));
    act(() => result.current.confirmGenerate());
    await waitFor(() => expect(result.current.generateOpen).toBe(false));
    expect(api.generateChildren).toHaveBeenCalledWith("a1");
  });

  it("chưa lưu công tắc tách hoặc chưa bật thì không sinh được", async () => {
    const { result } = render("a1");
    await waitFor(() => expect(result.current.form.accountCode).toBe("6421"));
    expect(result.current.canGenerate).toBe(false);
    act(() => result.current.setField("isSplit", true));
    expect(result.current.canGenerate).toBe(false);
  });

  it("tài khoản con: khóa sửa chiều, hiện chi nhánh và hóa đơn", async () => {
    api.get.mockResolvedValue({
      id: "a1",
      accountCode: "1561011",
      accountName: "Giá mua - PQ - Có HĐ",
      accountType: "ASSET",
      parentId: "p",
      isActive: true,
      baseAccountId: "p",
      branchId: "pq",
      invoiceFlag: 1,
    });
    const { result } = render("a1");
    await waitFor(() =>
      expect(result.current.branchLabel).toBe("PQ — Phổ Quang"),
    );
    expect(result.current.isChild).toBe(true);
    expect(result.current.invoiceLabel).toBe("Có hóa đơn");
    expect(result.current.splitLabel).toBe("Tài khoản con");
    expect(result.current.canGenerate).toBe(false);
  });
});
