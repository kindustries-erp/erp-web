import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import type { GarageItem } from "../domain/garageItem";
import { useGarageItemDrawer } from "./GarageItemDrawer.hook";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
}));

vi.mock("../api/garageItemsApi", () => ({ garageItemsV2Api: api }));
vi.mock("../api/garageItemGroupsApi", () => ({
  garageItemGroupsV2Api: {
    list: vi.fn().mockResolvedValue([
      {
        id: "g1",
        groupCode: "PT",
        groupName: "Phụ tùng",
        isActive: true,
        inventoryAccountId: "a1561",
        revenueAccountId: null,
        cogsAccountId: null,
      },
    ]),
  },
}));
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
      {
        id: "a632",
        accountCode: "632",
        accountName: "Giá vốn",
        isActive: true,
        baseAccountId: null,
      },
    ],
  }),
}));

const record: GarageItem = {
  id: "i1",
  itemCode: "DV-1",
  itemName: "Thay dầu",
  unit: "Lần",
  itemType: "DV",
  itemGroup: null,
  unitPrice: 150000,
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

const setup = (recordId: string | null, mode: "view" | "edit" = "view") => {
  const onClose = vi.fn();
  const hook = renderHook(
    () =>
      useGarageItemDrawer({
        open: true,
        recordId,
        mode,
        canUpdate: true,
        onClose,
      }),
    { wrapper },
  );
  return { ...hook, onClose };
};

describe("useGarageItemDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2ToastStore.setState({ toasts: [] });
  });

  it("mở bản ghi có sẵn: nạp form ở chế độ xem, chưa bẩn", async () => {
    api.get.mockResolvedValue(record);
    const { result } = setup("i1");
    await waitFor(() => expect(result.current.form.itemCode).toBe("DV-1"));
    expect(result.current.viewing).toBe(true);
    expect(result.current.creating).toBe(false);
    expect(result.current.form.unit).toBe("Lần");
    expect(result.current.form.itemGroup).toBe("");
    expect(result.current.dirty).toBe(false);
  });

  it("tạo mới thiếu loại hàng: báo trường lỗi và không gọi API", () => {
    const { result } = setup(null, "edit");
    expect(result.current.creating).toBe(true);
    expect(result.current.viewing).toBe(false);
    act(() => result.current.setField("itemName", "Ốc"));
    expect(result.current.dirty).toBe(true);
    act(() => result.current.submit());
    expect(result.current.errorField).toBe("itemType");
    expect(api.create).not.toHaveBeenCalled();
    act(() => result.current.setField("itemType", "PT"));
    expect(result.current.errorField).toBeNull();
  });

  it("tạo dịch vụ GCN không nhập mã: gửi cờ GCN; đổi sang loại khác thì bỏ cờ", async () => {
    api.create.mockResolvedValue({ ...record, id: "i4" });
    const { result, onClose } = setup(null, "edit");
    act(() => {
      result.current.setField("itemType", "DV");
      result.current.setField("itemName", "Phục hồi mâm");
      result.current.setField("isOutsourced", true);
    });
    expect(result.current.form.isOutsourced).toBe(true);
    act(() => result.current.setField("itemType", "PT"));
    expect(result.current.form.isOutsourced).toBe(false);
    act(() => {
      result.current.setField("itemType", "DV");
      result.current.setField("isOutsourced", true);
    });
    act(() => result.current.submit());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({
        itemCode: "",
        itemType: "DV",
        isOutsourced: true,
      }),
    );
  });

  it("tạo mới hợp lệ: gọi create rồi đóng drawer", async () => {
    api.create.mockResolvedValue({ ...record, id: "i2" });
    const { result, onClose } = setup(null, "edit");
    act(() => {
      result.current.setField("itemType", "VT");
      result.current.setField("itemCode", "VT-9");
      result.current.setField("itemName", "Ốc");
    });
    act(() => result.current.submit());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({ itemCode: "VT-9", itemName: "Ốc" }),
    );
  });

  it("tạo mới từ ô tìm: điền sẵn chữ đang gõ, lưu xong trả mã vừa tạo rồi đóng", async () => {
    const created = { ...record, id: "i3", itemCode: "PT-NEW" };
    api.create.mockResolvedValue(created);
    const onClose = vi.fn();
    const onCreated = vi.fn();
    const { result } = renderHook(
      () =>
        useGarageItemDrawer({
          open: true,
          recordId: null,
          mode: "edit",
          canUpdate: false,
          onClose,
          initialForm: { itemCode: "PT-NEW" },
          onCreated,
        }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.form.itemCode).toBe("PT-NEW"));
    expect(result.current.dirty).toBe(false);
    act(() => {
      result.current.setField("itemType", "PT");
      result.current.setField("itemName", "Lọc gió");
    });
    act(() => result.current.submit());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onCreated).toHaveBeenCalledWith(created);
  });

  it("sửa bản ghi có sẵn: gọi update theo id", async () => {
    api.get.mockResolvedValue(record);
    api.update.mockResolvedValue(record);
    const { result, onClose } = setup("i1", "edit");
    await waitFor(() => expect(result.current.form.itemCode).toBe("DV-1"));
    act(() => result.current.setField("unitPrice", 200000));
    act(() => result.current.submit());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.update).toHaveBeenCalledWith(
      "i1",
      expect.objectContaining({ unitPrice: 200000 }),
    );
  });

  it("tài khoản hiệu lực: ghi đè trên mã hàng trước, nhóm đang dùng sau", async () => {
    api.get.mockResolvedValue({
      ...record,
      itemGroup: "PT",
      cogsAccountId: "a632",
    });
    const { result } = setup("i1");
    await waitFor(() =>
      expect(result.current.effectiveAccountLabels).toEqual({
        inventoryAccountId: "1561 — Hàng hóa (Theo nhóm)",
        cogsAccountId: "632 — Giá vốn (Ghi đè)",
      }),
    );
    expect(result.current.groupAccountLabels).toEqual({
      inventoryAccountId: "Theo nhóm: 1561 — Hàng hóa",
    });
    // Tài khoản con theo chi nhánh và hóa đơn không nằm trong ô chọn
    expect(result.current.accountOptions.map((o) => o.value)).toEqual([
      "a1561",
      "a632",
    ]);
  });
});
