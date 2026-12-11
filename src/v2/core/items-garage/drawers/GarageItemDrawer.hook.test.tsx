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

  it("tạo mới thiếu mã hàng: báo trường lỗi và không gọi API", () => {
    const { result } = setup(null, "edit");
    expect(result.current.creating).toBe(true);
    expect(result.current.viewing).toBe(false);
    act(() => result.current.setField("itemName", "Ốc"));
    expect(result.current.dirty).toBe(true);
    act(() => result.current.submit());
    expect(result.current.errorField).toBe("itemCode");
    expect(api.create).not.toHaveBeenCalled();
  });

  it("tạo mới hợp lệ: gọi create rồi đóng drawer", async () => {
    api.create.mockResolvedValue({ ...record, id: "i2" });
    const { result, onClose } = setup(null, "edit");
    act(() => {
      result.current.setField("itemCode", "VT-9");
      result.current.setField("itemName", "Ốc");
    });
    act(() => result.current.submit());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.create).toHaveBeenCalledWith(
      expect.objectContaining({ itemCode: "VT-9", itemName: "Ốc" }),
    );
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
});
