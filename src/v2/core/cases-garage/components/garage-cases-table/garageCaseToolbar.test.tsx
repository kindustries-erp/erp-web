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

  it.each([
    [
      "QUOTED" as const,
      [
        ["Báo giá sửa chữa", GarageCasePrintKind.REPAIR_QUOTE],
        ["Xuất Excel báo giá", GarageCasePrintKind.REPAIR_QUOTE_EXCEL],
        ["Lệnh sửa chữa", GarageCasePrintKind.REPAIR_ORDER],
        ["Lợi nhuận dự kiến", GarageCasePrintKind.EXPECTED_PROFIT],
      ],
    ],
    [
      "COMPLETED" as const,
      [
        ["Báo giá sửa chữa", GarageCasePrintKind.REPAIR_QUOTE],
        ["Xuất Excel báo giá", GarageCasePrintKind.REPAIR_QUOTE_EXCEL],
        ["Lệnh sửa chữa", GarageCasePrintKind.REPAIR_ORDER],
        ["Quyết toán lệnh", GarageCasePrintKind.INSURANCE_SETTLEMENT],
        [
          "Xuất Excel quyết toán",
          GarageCasePrintKind.INSURANCE_SETTLEMENT_EXCEL,
        ],
        ["Lợi nhuận dự kiến", GarageCasePrintKind.EXPECTED_PROFIT],
      ],
    ],
  ])("nhóm In báo giá theo trạng thái %s", (status, expected) => {
    const onPrint = vi.fn();
    const item = { ...caseItem(), status };
    const groups = buildGarageCaseRowActions({
      t: fallback,
      canUpdate: true,
      onOpenDetail: vi.fn(),
      onOpenEdit: vi.fn(),
      onOpenFinancials: vi.fn(),
      onPrint,
    })(item);
    const items =
      groups.find((g) => g.groupLabel === "In báo giá")?.items ?? [];
    items.forEach((action) => action.onClick());
    expect(
      items.map((action, i) => [action.label, onPrint.mock.calls[i][1]]),
    ).toEqual(expected);
    expect(onPrint.mock.calls.every(([row]) => row === item)).toBe(true);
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
    const label = "Đối soát thu chi & hóa đơn (Excel)";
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
