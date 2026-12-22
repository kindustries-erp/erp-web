import { describe, expect, it, vi } from "vitest";
import { garageCasesLocale } from "../../garageCases.locale";
import { GarageCasePrintKind } from "../garage-case-print/garageCasePrint.type";
import {
  GarageCaseStatusGroup,
  garageCaseStatusGroupItems,
  parseGarageCaseStatusGroup,
} from "./garageCaseStatusGroup.config";
import { buildGarageCaseRowActions } from "./GarageCasesTable.row-actions";
import { caseItem } from "./mocks/garageCaseColumns.fixture";

const fallback = (_key: string, text: string) => text;

const setup = (canUpdate: boolean) => {
  const handlers = {
    onOpenDetail: vi.fn(),
    onOpenEdit: vi.fn(),
    onOpenFinancials: vi.fn(),
  };
  const item = caseItem();
  const actions = buildGarageCaseRowActions({
    t: fallback,
    canUpdate,
    ...handlers,
  })(item).flatMap((group) => group.items);
  return { handlers, item, actions };
};

describe("nhóm trạng thái phiếu", () => {
  it("có bốn nhóm; giá trị lạ trên URL thì về Tất cả", () => {
    expect(garageCaseStatusGroupItems(fallback).map((i) => i.label)).toEqual([
      "Tất cả",
      "Báo giá",
      "Đang làm",
      "Kết thúc",
    ]);
    expect(parseGarageCaseStatusGroup("in_progress")).toBe(
      GarageCaseStatusGroup.IN_PROGRESS,
    );
    expect(parseGarageCaseStatusGroup("x")).toBe(GarageCaseStatusGroup.ALL);
    expect(parseGarageCaseStatusGroup(null)).toBe(GarageCaseStatusGroup.ALL);
  });

  it("mọi nhãn mới có đủ tiếng Việt và tiếng Anh", () => {
    for (const group of ["statusGroup", "rowActions"] as const) {
      const vietnamese = garageCasesLocale.vi[group] as Record<string, string>;
      const english = garageCasesLocale.en[group] as Record<string, string>;
      expect(Object.keys(english)).toEqual(Object.keys(vietnamese));
    }
  });
});

describe("buildGarageCaseRowActions", () => {
  it("Nhân bản: có onClone thì thêm mục, không có quyền tạo thì khóa kèm lý do", () => {
    const onClone = vi.fn();
    const item = caseItem();
    const build = (canCreate: boolean) =>
      buildGarageCaseRowActions({
        t: fallback,
        canUpdate: true,
        canCreate,
        onClone,
        onOpenDetail: vi.fn(),
        onOpenEdit: vi.fn(),
        onOpenFinancials: vi.fn(),
      })(item)
        .flatMap((group) => group.items)
        .find((a) => a.label === "Nhân bản");
    const clone = build(true);
    expect(clone?.disabled).toBe(false);
    clone?.onClick();
    expect(onClone).toHaveBeenCalledWith(item);
    expect(build(false)).toMatchObject({
      disabled: true,
      disabledReason: "Bạn không có quyền tạo phiếu garage",
    });
  });

  it("đủ năm thao tác, mỗi thao tác gọi đúng hàm", () => {
    const { handlers, item, actions } = setup(true);
    expect(actions.map((a) => a.label)).toEqual([
      "Xem chi tiết",
      "Chi tiết theo đối tượng",
      "Chỉnh sửa",
      "Phân loại",
      "Đối soát",
    ]);
    actions.forEach((action) => {
      expect(action.disabled).toBeFalsy();
      action.onClick();
    });
    expect(handlers.onOpenDetail).toHaveBeenCalledTimes(2);
    expect(handlers.onOpenEdit).toHaveBeenCalledTimes(2);
    expect(handlers.onOpenFinancials).toHaveBeenCalledWith(item);
  });

  it("không có quyền sửa thì khóa Chỉnh sửa và Phân loại, kèm lý do", () => {
    const { actions } = setup(false);
    expect(actions.filter((a) => a.disabled).map((a) => a.label)).toEqual([
      "Chỉnh sửa",
      "Phân loại",
    ]);
    expect(actions[2].disabledReason).toContain("không có quyền");
  });

  it("có onPrint thì thêm nhóm In báo giá với 3 lựa chọn in và xuất Excel", () => {
    const onPrint = vi.fn();
    const item = caseItem();
    const groups = buildGarageCaseRowActions({
      t: fallback,
      canUpdate: true,
      onOpenDetail: vi.fn(),
      onOpenEdit: vi.fn(),
      onOpenFinancials: vi.fn(),
      onPrint,
    })(item);
    const printGroup = groups.find((g) => g.groupLabel === "In báo giá");
    expect(printGroup?.items.map((i) => i.label)).toEqual([
      "Báo giá sửa chữa",
      "Quyết toán lệnh",
      "Lợi nhuận dự kiến",
      "Xuất Excel báo giá",
    ]);
    printGroup?.items.forEach((action) => action.onClick());
    expect(onPrint).toHaveBeenNthCalledWith(
      1,
      item,
      GarageCasePrintKind.REPAIR_QUOTE,
    );
    expect(onPrint).toHaveBeenNthCalledWith(
      2,
      item,
      GarageCasePrintKind.INSURANCE_SETTLEMENT,
    );
    expect(onPrint).toHaveBeenNthCalledWith(
      3,
      item,
      GarageCasePrintKind.EXPECTED_PROFIT,
    );
    expect(onPrint).toHaveBeenNthCalledWith(
      4,
      item,
      GarageCasePrintKind.REPAIR_QUOTE_EXCEL,
    );
  });
});

describe("buildGarageCaseRowActions: đối chiếu thu chi", () => {
  it("chỉ có mục khi được truyền onReconcile", () => {
    const onReconcile = vi.fn();
    const item = caseItem();
    const base = {
      t: fallback,
      canUpdate: true,
      onOpenDetail: vi.fn(),
      onOpenEdit: vi.fn(),
      onOpenFinancials: vi.fn(),
    };
    const label = "Đối chiếu thu chi (Excel)";
    const without = buildGarageCaseRowActions(base)(item).flatMap(
      (g) => g.items,
    );
    expect(without.some((a) => a.label === label)).toBe(false);
    const withIt = buildGarageCaseRowActions({ ...base, onReconcile })(
      item,
    ).flatMap((g) => g.items);
    withIt.find((a) => a.label === label)?.onClick?.();
    expect(onReconcile).toHaveBeenCalledWith(item);
  });
});
