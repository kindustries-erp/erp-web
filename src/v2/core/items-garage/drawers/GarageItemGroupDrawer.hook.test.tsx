import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GarageItemGroup } from "../domain/garageItemGroup";
import { useGarageItemGroupDrawer } from "./GarageItemGroupDrawer.hook";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("../api/garageItemGroupsApi", () => ({ garageItemGroupsV2Api: api }));
vi.mock("@/v2/core/chart-of-accounts", () => ({
  chartAccountLabel: (code: string, name: string) => `${code} — ${name}`,
  useChartAccountOptionsQuery: () => ({
    data: [
      {
        id: "a1561",
        accountCode: "1561",
        accountName: "Hàng hóa",
        isActive: true,
        baseAccountId: null,
      },
      {
        id: "a1561011",
        accountCode: "1561011",
        accountName: "Hàng hóa PQ",
        isActive: true,
        baseAccountId: "a1561",
      },
    ],
  }),
}));

const group: GarageItemGroup = {
  id: "g1",
  groupCode: "PT",
  groupName: "Phụ tùng",
  isActive: true,
  inventoryAccountId: "a1561",
  revenueAccountId: null,
  cogsAccountId: null,
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={
      new QueryClient({
        defaultOptions: {
          queries: { retry: false },
          mutations: { retry: false },
        },
      })
    }
  >
    {children}
  </QueryClientProvider>
);

const setup = (target: GarageItemGroup | null) => {
  const onClose = vi.fn();
  const hook = renderHook(
    () =>
      useGarageItemGroupDrawer({
        open: true,
        group: target,
        canUpdate: true,
        onClose,
      }),
    { wrapper },
  );
  return { ...hook, onClose };
};

describe("useGarageItemGroupDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.list.mockResolvedValue([]);
    api.create.mockResolvedValue(group);
    api.update.mockResolvedValue(group);
  });

  it("nạp nhóm đang sửa, chỉ cho chọn tài khoản gốc và có nhãn tài khoản", () => {
    const { result } = setup(group);
    expect(result.current.creating).toBe(false);
    expect(result.current.form.groupCode).toBe("PT");
    expect(result.current.dirty).toBe(false);
    expect(result.current.accountOptions.map((o) => o.value)).toEqual([
      "a1561",
    ]);
    expect(result.current.accountLabels).toEqual({
      inventoryAccountId: "1561 — Hàng hóa",
    });
  });

  it("mã nhóm sai định dạng thì báo lỗi và không gọi API", () => {
    const { result } = setup(null);
    act(() => result.current.setField("groupCode", "phụ tùng"));
    act(() => result.current.submit());
    expect(result.current.errorField).toBe("groupCode");
    expect(api.create).not.toHaveBeenCalled();
  });

  it("tạo nhóm hợp lệ thì gọi create rồi đóng drawer", async () => {
    const { result, onClose } = setup(null);
    act(() => {
      result.current.setField("groupCode", "PT");
      result.current.setField("groupName", "Phụ tùng");
    });
    expect(result.current.dirty).toBe(true);
    act(() => result.current.submit());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({ groupCode: "PT", groupName: "Phụ tùng" }),
    );
  });

  it("sửa nhóm thì gọi update theo id", async () => {
    const { result, onClose } = setup(group);
    act(() => result.current.setField("groupName", "Phụ tùng ô tô"));
    act(() => result.current.submit());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.update).toHaveBeenCalledWith(
      "g1",
      expect.objectContaining({ groupName: "Phụ tùng ô tô" }),
    );
  });
});
