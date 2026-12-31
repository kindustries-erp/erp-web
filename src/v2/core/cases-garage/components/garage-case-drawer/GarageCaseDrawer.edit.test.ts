import { describe, expect, it, vi } from "vitest";
import {
  buildGarageCaseDrawerActions,
  buildGarageCaseDrawerPrintItems,
} from "./CasesGarageDrawer.edit";
import { GarageCasePrintKind } from "../garage-case-print/garageCasePrint.type";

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
  it("đang xem có nút Nhân bản khi được truyền onClone; đang sửa thì không", () => {
    const onClone = vi.fn();
    const actions =
      buildGarageCaseDrawerActions(
        t,
        edit,
        false,
        undefined,
        undefined,
        0,
        onClone,
      ) ?? [];
    const clone = actions.find((a) => a.label === "Nhân bản");
    clone?.onClick?.();
    expect(onClone).toHaveBeenCalled();
    const editingActions =
      buildGarageCaseDrawerActions(
        t,
        { ...edit, editing: true },
        false,
        undefined,
        undefined,
        0,
        onClone,
      ) ?? [];
    expect(editingActions.some((a) => a.label === "Nhân bản")).toBe(false);
  });

  it("mobile có nút sửa ở chân drawer; desktop dùng nút trên đầu", () => {
    const [action] = buildGarageCaseDrawerActions(t, edit, true) ?? [];
    action.onClick?.();
    expect(action.label).toBe("Chỉnh sửa");
    expect(edit.onStart).toHaveBeenCalled();
    expect(buildGarageCaseDrawerActions(t, edit, false)).toBeUndefined();
  });

  it("đang xem có nút đồng bộ KGara; phiếu tạo trên ERP thì ẩn nút", () => {
    const sync = { syncing: false, available: true, onSync: vi.fn() };
    const [action] = buildGarageCaseDrawerActions(t, edit, false, sync) ?? [];
    expect(action).toMatchObject({
      label: "Đồng bộ chi tiết từ KGara",
      disabled: false,
      align: "left",
    });
    action.onClick?.();
    expect(sync.onSync).toHaveBeenCalled();

    expect(
      buildGarageCaseDrawerActions(t, edit, false, {
        ...sync,
        available: false,
      }),
    ).toBeUndefined();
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

describe("buildGarageCaseDrawerPrintItems", () => {
  const labels = (
    ...args: Parameters<typeof buildGarageCaseDrawerPrintItems>
  ) => buildGarageCaseDrawerPrintItems(...args)?.map((item) => item.label);

  it("đang báo giá: có báo giá, Excel và lợi nhuận, chưa có Quyết toán lệnh", () => {
    const print = { onPrint: vi.fn() };
    const items =
      buildGarageCaseDrawerPrintItems(t, print, false, "QUOTED") ?? [];
    expect(items.map((item) => item.label)).toEqual([
      "Báo giá sửa chữa",
      "Xuất Excel báo giá",
      "Lệnh sửa chữa",
      "Lợi nhuận dự kiến",
    ]);
    items.forEach((item) => item.onClick?.());
    expect(print.onPrint.mock.calls.map(([kind]) => kind)).toEqual([
      GarageCasePrintKind.REPAIR_QUOTE,
      GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
      GarageCasePrintKind.REPAIR_ORDER,
      GarageCasePrintKind.EXPECTED_PROFIT,
    ]);
  });

  it("Hoàn thành: vẫn có báo giá và Excel báo giá, thêm Quyết toán lệnh và Excel quyết toán", () => {
    expect(labels(t, { onPrint: vi.fn() }, false, "COMPLETED")).toEqual([
      "Báo giá sửa chữa",
      "Xuất Excel báo giá",
      "Lệnh sửa chữa",
      "Quyết toán lệnh",
      "Xuất Excel quyết toán",
      "Lợi nhuận dự kiến",
    ]);
  });

  it("đang nhập không có Excel; Lợi nhuận dự kiến chỉ có ở phiếu đã tạo; không truyền print thì không có menu", () => {
    const onPrint = vi.fn();
    expect(labels(t, { onPrint }, true)).toEqual([
      "Báo giá sửa chữa",
      "Lệnh sửa chữa",
    ]);
    expect(labels(t, { onPrint }, true, "COMPLETED")).toEqual([
      "Báo giá sửa chữa",
      "Lệnh sửa chữa",
      "Quyết toán lệnh",
      "Lợi nhuận dự kiến",
    ]);
    expect(labels(t, undefined, false, "QUOTED")).toBeUndefined();
  });
});

describe("buildGarageCaseDrawerActions: đối chiếu thu chi", () => {
  it("có nút khi được truyền onReconcile, đang sửa thì không", () => {
    const onReconcile = vi.fn();
    const args = [undefined, undefined, 0, undefined, undefined] as const;
    const actions =
      buildGarageCaseDrawerActions(t, edit, false, ...args, onReconcile) ?? [];
    actions.find((a) => a.label === "Đối soát thu chi & hóa đơn")?.onClick?.();
    expect(onReconcile).toHaveBeenCalled();
    const editing =
      buildGarageCaseDrawerActions(
        t,
        { ...edit, editing: true },
        false,
        ...args,
        onReconcile,
      ) ?? [];
    expect(editing.some((a) => a.label === "Đối soát thu chi & hóa đơn")).toBe(
      false,
    );
  });
});

describe("buildGarageCaseDrawerActions saveDisabled", () => {
  it("edit.saveDisabled ghi đè điều kiện mặc định theo dirty", () => {
    const save = (saveDisabled?: boolean) =>
      buildGarageCaseDrawerActions(
        t,
        { ...edit, editing: true, dirty: true, saveDisabled },
        false,
      )?.find((a) => a.primary);
    expect(save(undefined)?.disabled).toBe(false);
    expect(save(true)?.disabled).toBe(true);
  });
});
