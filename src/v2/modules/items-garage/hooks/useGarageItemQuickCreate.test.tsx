import { describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { useGarageItemQuickCreate } from "./useGarageItemQuickCreate";

const perm = vi.hoisted(() => ({ canCreate: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => perm.canCreate,
}));
vi.mock("@/v2/core/items-garage", () => ({
  GarageItemDrawer: ({
    onCreated,
    onClose,
  }: {
    onCreated: (item: Record<string, unknown>) => void;
    onClose: () => void;
  }) => (
    <button
      type="button"
      onClick={() => {
        onCreated({
          id: "n1",
          itemCode: "PT-MOI",
          itemName: "Lọc gió",
          unitPrice: 110000,
          purchasePrice: 80000,
        });
        onClose();
      }}
    >
      save-item
    </button>
  ),
}));

describe("useGarageItemQuickCreate", () => {
  it("không có quyền tạo mã hàng thì không có nút", () => {
    perm.canCreate = false;
    const { result } = renderHook(() => useGarageItemQuickCreate(vi.fn()));
    expect(result.current.action).toBeUndefined();
    expect(result.current.overlay).toBeNull();
    perm.canCreate = true;
  });

  it("bấm nút mở drawer tạo mã; lưu xong trả mã với giá bán, giá vốn rồi đóng", () => {
    const onCreated = vi.fn();
    const { result, rerender } = renderHook(() =>
      useGarageItemQuickCreate(onCreated),
    );
    expect(result.current.action?.label).toBe("Thêm mã hàng");
    act(() => result.current.action?.onClick?.());
    rerender();
    const { unmount } = render(<>{result.current.overlay}</>);
    fireEvent.click(screen.getByText("save-item"));
    expect(onCreated).toHaveBeenCalledWith(
      expect.objectContaining({
        itemCode: "PT-MOI",
        unitPrice: 110000,
        unitCost: 80000,
      }),
    );
    unmount();
    rerender();
    expect(result.current.overlay).toBeNull();
  });
});
