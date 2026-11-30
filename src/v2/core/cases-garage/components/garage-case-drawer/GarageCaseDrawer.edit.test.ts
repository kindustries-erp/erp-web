import { describe, expect, it, vi } from "vitest";
import { buildGarageCaseDrawerActions } from "./GarageCaseDrawer.edit";

const t = (_key: string, fallback: string) => fallback;
const edit = {
  editing: false,
  dirty: false,
  saving: false,
  onStart: vi.fn(),
  onCancel: vi.fn(),
  onSave: vi.fn(),
};

describe("buildGarageCaseDrawerActions", () => {
  it("mobile có nút sửa ở chân drawer; desktop dùng nút trên đầu", () => {
    const [action] = buildGarageCaseDrawerActions(t, edit, true) ?? [];
    action.onClick?.();
    expect(action.label).toBe("Chỉnh sửa");
    expect(edit.onStart).toHaveBeenCalled();
    expect(buildGarageCaseDrawerActions(t, edit, false)).toBeUndefined();
  });

  it("đang xem có nút đồng bộ KGara; phiếu nhập tay thì khóa kèm lý do", () => {
    const sync = { syncing: false, available: true, onSync: vi.fn() };
    const [action] = buildGarageCaseDrawerActions(t, edit, false, sync) ?? [];
    expect(action).toMatchObject({
      label: "Đồng bộ chi tiết từ KGara",
      disabled: false,
      align: "left",
    });
    action.onClick?.();
    expect(sync.onSync).toHaveBeenCalled();

    const [locked] =
      buildGarageCaseDrawerActions(t, edit, false, {
        ...sync,
        available: false,
      }) ?? [];
    expect(locked.disabled).toBe(true);
    expect(locked.disabledReason).toContain("nhập tay");
    expect(
      buildGarageCaseDrawerActions(t, { ...edit, editing: true }, false, sync),
    ).toHaveLength(2);
  });

  it("không được sửa thì không có nút; đang sửa thì có Hủy và Lưu", () => {
    expect(
      buildGarageCaseDrawerActions(t, { ...edit, onStart: undefined }, true),
    ).toBeUndefined();
    expect(buildGarageCaseDrawerActions(t, undefined, true)).toBeUndefined();
    expect(
      buildGarageCaseDrawerActions(t, { ...edit, editing: true }, true)?.map(
        (action) => action.label,
      ),
    ).toEqual(["Hủy", "Lưu thay đổi"]);
  });
});
