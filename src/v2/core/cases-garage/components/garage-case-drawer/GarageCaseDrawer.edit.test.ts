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
  it("phiếu xe bảo hiểm có thêm Quyết toán lệnh, kể cả khi đang nhập", () => {
    const print = { onPrint: vi.fn(), insurance: true };
    const viewing = buildGarageCaseDrawerPrintItems(t, print, false) ?? [];
    expect(viewing.map((item) => item.label)).toEqual([
      "Báo giá sửa chữa",
      "Quyết toán lệnh",
      "Lợi nhuận dự kiến",
      "Xuất Excel báo giá",
    ]);
    viewing[1].onClick?.();
    expect(print.onPrint).toHaveBeenCalledWith(
      GarageCasePrintKind.INSURANCE_SETTLEMENT,
    );
    const editing = buildGarageCaseDrawerPrintItems(t, print, true) ?? [];
    expect(editing.map((item) => item.label)).toEqual([
      "Báo giá sửa chữa",
      "Quyết toán lệnh",
    ]);
  });

  it("đang xem có hai mục in và mục xuất Excel, bấm gọi đúng loại", () => {
    const print = { onPrint: vi.fn() };
    const items = buildGarageCaseDrawerPrintItems(t, print, false) ?? [];
    expect(items.map((item) => item.label)).toEqual([
      "Báo giá sửa chữa",
      "Lợi nhuận dự kiến",
      "Xuất Excel báo giá",
    ]);
    items.forEach((item) => item.onClick?.());
    expect(print.onPrint).toHaveBeenNthCalledWith(
      1,
      GarageCasePrintKind.REPAIR_QUOTE,
    );
    expect(print.onPrint).toHaveBeenNthCalledWith(
      2,
      GarageCasePrintKind.EXPECTED_PROFIT,
    );
    expect(print.onPrint).toHaveBeenNthCalledWith(
      3,
      GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
    );
  });

  it("đang nhập chỉ có Báo giá sửa chữa (in từ bản nháp); không truyền print thì không có menu", () => {
    const print = { onPrint: vi.fn() };
    const items = buildGarageCaseDrawerPrintItems(t, print, true) ?? [];
    expect(items.map((item) => item.label)).toEqual(["Báo giá sửa chữa"]);
    expect(
      buildGarageCaseDrawerPrintItems(t, undefined, false),
    ).toBeUndefined();
  });
});

describe("buildGarageCaseDrawerActions: đối chiếu thu chi", () => {
  it("có nút khi được truyền onReconcile, đang sửa thì không", () => {
    const onReconcile = vi.fn();
    const args = [undefined, undefined, 0, undefined, undefined] as const;
    const actions =
      buildGarageCaseDrawerActions(t, edit, false, ...args, onReconcile) ?? [];
    actions.find((a) => a.label === "Đối chiếu thu chi")?.onClick?.();
    expect(onReconcile).toHaveBeenCalled();
    const editing =
      buildGarageCaseDrawerActions(
        t,
        { ...edit, editing: true },
        false,
        ...args,
        onReconcile,
      ) ?? [];
    expect(editing.some((a) => a.label === "Đối chiếu thu chi")).toBe(false);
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
