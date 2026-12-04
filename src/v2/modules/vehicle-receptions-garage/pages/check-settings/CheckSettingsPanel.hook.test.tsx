import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CheckTemplateKind,
  type CheckTemplateFormValue,
  type CheckTemplateTree,
} from "@/v2/core/vehicle-receptions";
import { angle } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useCheckSettingsPanel } from "./CheckSettingsPanel.hook";

const create = vi.fn();
const update = vi.fn();
const reorder = vi.fn();
const remove = vi.fn();
const toast = {
  t: (k: string) => k,
  ok: vi.fn(),
  fail: vi.fn(),
  warn: vi.fn(),
};

const item = angle({
  id: "t1",
  parentId: "s1",
  kind: CheckTemplateKind.ITEM,
  code: "RADIO",
});
const item2 = angle({ id: "t2", parentId: "s1", kind: CheckTemplateKind.ITEM });
const section = {
  ...angle({ id: "s1", kind: CheckTemplateKind.SECTION }),
  items: [item, item2],
};
const tree: CheckTemplateTree = { sections: [section], photoAngles: [angle()] };

vi.mock("../../api", () => ({
  useCheckTemplatesQuery: () => ({ data: tree, isLoading: false }),
  useCheckTemplateMutations: () => ({
    create: { mutateAsync: create, isPending: false },
    update: { mutateAsync: update, isPending: false },
    reorder: { mutateAsync: reorder, isPending: false },
    remove: { mutateAsync: remove, isPending: false },
  }),
}));
vi.mock("../../hooks/useReceptionToast", () => ({
  useReceptionToast: () => toast,
}));

const form = { code: "X" } as unknown as CheckTemplateFormValue;

describe("useCheckSettingsPanel", () => {
  beforeEach(() => vi.clearAllMocks());

  it("thêm hạng mục: mở form theo nhóm, lưu gọi create rồi đóng form", async () => {
    const { result } = renderHook(() => useCheckSettingsPanel());
    expect(result.current.tree).toBe(tree);
    act(() => result.current.openAddItem(section));
    expect(result.current.formState).toEqual({
      kind: CheckTemplateKind.ITEM,
      section,
    });
    await act(() => result.current.submit(form));
    expect(create).toHaveBeenCalledWith(form);
    expect(update).not.toHaveBeenCalled();
    expect(toast.ok).toHaveBeenCalledWith("templateSaved");
    expect(result.current.formState).toBeNull();
  });

  it("sửa dòng: tìm nhóm cha, lưu gọi update; lỗi thì giữ form", async () => {
    const { result } = renderHook(() => useCheckSettingsPanel());
    act(() => result.current.openEdit(item));
    expect(result.current.formState?.section).toBe(section);

    const error = new Error("boom");
    update.mockRejectedValueOnce(error);
    await act(() => result.current.submit(form));
    expect(update).toHaveBeenCalledWith({ id: "t1", form });
    expect(toast.fail).toHaveBeenCalledWith(error);
    expect(result.current.formState).not.toBeNull();
  });

  it("sắp xếp: đổi chỗ trong nhóm; ở đầu danh sách thì không gọi API", async () => {
    const { result } = renderHook(() => useCheckSettingsPanel());
    await act(() => result.current.move(item, [item, item2], 1));
    expect(reorder).toHaveBeenCalledWith({
      kind: CheckTemplateKind.ITEM,
      ids: ["t2", "t1"],
      parentId: "s1",
    });
    reorder.mockClear();
    await act(() => result.current.move(item, [item, item2], -1));
    expect(reorder).not.toHaveBeenCalled();
  });

  it("xóa có xác nhận: gọi remove, báo thành công và bỏ chọn", async () => {
    const { result } = renderHook(() => useCheckSettingsPanel());
    await act(() => result.current.confirmDelete());
    expect(remove).not.toHaveBeenCalled();

    act(() => result.current.setDeleteTarget(item));
    await act(() => result.current.confirmDelete());
    expect(remove).toHaveBeenCalledWith("t1");
    expect(toast.ok).toHaveBeenCalledWith("templateDeleted");
    expect(result.current.deleteTarget).toBeNull();
  });
});
