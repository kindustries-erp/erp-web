import { describe, expect, it, vi } from "vitest";
import {
  buildGarageCasesBulkActions,
  buildGarageCasesToolbarCreate,
} from "./garageCasesTab.actions";

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("buildGarageCasesToolbarCreate", () => {
  it("tạo nút chính và menu 2 nhóm Tra cứu / Thao tác khi đủ quyền", () => {
    const onCreate = vi.fn();
    const onOpenExport = vi.fn();
    const onOpenGuide = vi.fn();

    const create = buildGarageCasesToolbarCreate({
      t,
      canCreate: true,
      onCreate,
      onOpenExport,
      onOpenGuide,
    });

    expect(create?.label).toBe("Thêm phiếu dịch vụ");
    create?.onClick?.();
    expect(onCreate).toHaveBeenCalledTimes(1);

    expect(create?.actions).toHaveLength(2);
    const [lookup, operate] = create!.actions!;
    expect(lookup.groupLabel).toBe("Tra cứu");
    expect(lookup.items.map((i) => i.label)).toEqual([
      "Xuất Excel",
      "Sơ đồ quy trình",
    ]);
    expect(operate.groupLabel).toBe("Thao tác");
    expect(operate.hidden).toBe(false);
    expect(operate.items.map((i) => i.label)).toEqual(["Thêm phiếu dịch vụ"]);

    lookup.items[0].onClick?.();
    lookup.items[1].onClick?.();
    expect(onOpenExport).toHaveBeenCalledTimes(1);
    expect(onOpenGuide).toHaveBeenCalledTimes(1);
  });

  it("chỉ còn nút dropdown Thao tác khi không có quyền tạo", () => {
    const create = buildGarageCasesToolbarCreate({
      t,
      canCreate: false,
      onCreate: vi.fn(),
      onOpenExport: vi.fn(),
    });

    expect(create?.label).toBe("Thao tác");
    expect(create?.onClick).toBeUndefined();
    expect(create?.actions?.[0].items.map((i) => i.label)).toEqual([
      "Xuất Excel",
    ]);
    expect(create?.actions?.[1].hidden).toBe(true);
  });

  it("có Đối soát thu chi & hóa đơn trong nhóm Tra cứu khi truyền onOpenReconcile", () => {
    const onOpenReconcile = vi.fn();
    const create = buildGarageCasesToolbarCreate({
      t,
      canCreate: true,
      onCreate: vi.fn(),
      onOpenExport: vi.fn(),
      onOpenReconcile,
    });
    const lookup = create!.actions![0];
    expect(lookup.items.map((i) => i.label)).toEqual([
      "Xuất Excel",
      "Đối soát thu chi & hóa đơn",
    ]);
    lookup.items[1].onClick?.();
    expect(onOpenReconcile).toHaveBeenCalledTimes(1);
  });

  it("có sync thì nút chính là đồng bộ, ẩn nhóm Thêm phiếu khi không cho tạo", () => {
    const onSync = vi.fn();
    const create = buildGarageCasesToolbarCreate({
      t,
      canCreate: false,
      onCreate: vi.fn(),
      onOpenExport: vi.fn(),
      sync: { label: "Đồng bộ phiếu OJ từ KGara", onClick: onSync },
    });
    expect(create?.label).toBe("Đồng bộ phiếu OJ từ KGara");
    create?.onClick?.();
    expect(onSync).toHaveBeenCalledTimes(1);
    expect(create?.actions?.[1].hidden).toBe(true);
  });
});

describe("buildGarageCasesBulkActions", () => {
  it("disable So sánh phiếu khi chọn ít hơn 2 phiếu", () => {
    const groups = buildGarageCasesBulkActions({
      t,
      selectedCount: 1,
      onCompare: vi.fn(),
    });
    const item = groups[0].items[0];
    expect(item.disabled).toBe(true);
    expect(item.disabledReason).toBe("Chọn từ 2 đến 3 phiếu để so sánh");
  });

  it("disable So sánh phiếu khi chọn nhiều hơn 3 phiếu", () => {
    const groups = buildGarageCasesBulkActions({
      t,
      selectedCount: 4,
      onCompare: vi.fn(),
    });
    const item = groups[0].items[0];
    expect(item.disabled).toBe(true);
    expect(item.disabledReason).toBe(
      "Chỉ so sánh được tối đa 3 phiếu cùng lúc",
    );
  });

  it("bật So sánh phiếu và gọi onCompare khi chọn 2 hoặc 3 phiếu", () => {
    const onCompare = vi.fn();
    for (const selectedCount of [2, 3]) {
      const groups = buildGarageCasesBulkActions({
        t,
        selectedCount,
        onCompare,
      });
      const item = groups[0].items[0];
      expect(item.disabled).toBe(false);
      expect(item.disabledReason).toBeUndefined();
      item.onClick?.();
    }
    expect(onCompare).toHaveBeenCalledTimes(2);
  });
});

describe("buildGarageCasesBulkActions nhóm Thu chi", () => {
  it("không truyền voucher thì chỉ có nhóm So sánh", () => {
    const groups = buildGarageCasesBulkActions({
      t,
      selectedCount: 2,
      onCompare: vi.fn(),
    });
    expect(groups).toHaveLength(1);
  });

  it("tạo phiếu thu / phiếu chi cho các phiếu đã chọn", () => {
    const onCreate = vi.fn();
    const groups = buildGarageCasesBulkActions({
      t,
      selectedCount: 4,
      onCompare: vi.fn(),
      voucher: { canCreate: true, onCreate },
    });
    const group = groups[1];
    expect(group.groupLabel).toBe("Thu chi");
    const [receipt, payment] = group.items;
    expect(receipt.label).toBe("Tạo phiếu thu (4 phiếu)");
    expect(payment.label).toBe("Tạo phiếu chi (4 phiếu)");
    expect(receipt.disabled).toBe(false);
    receipt.onClick?.();
    payment.onClick?.();
    expect(onCreate).toHaveBeenNthCalledWith(1, "RECEIPT");
    expect(onCreate).toHaveBeenNthCalledWith(2, "PAYMENT");
  });

  it("khóa khi không có quyền tạo phiếu thu chi", () => {
    const groups = buildGarageCasesBulkActions({
      t,
      selectedCount: 2,
      onCompare: vi.fn(),
      voucher: { canCreate: false, onCreate: vi.fn() },
    });
    const item = groups[1].items[0];
    expect(item.disabled).toBe(true);
    expect(item.disabledReason).toBe("Bạn không có quyền tạo phiếu thu chi");
  });
});
