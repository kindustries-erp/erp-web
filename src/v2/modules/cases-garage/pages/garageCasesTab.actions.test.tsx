import { describe, expect, it, vi } from "vitest";
import { buildGarageCasesToolbarCreate } from "./garageCasesTab.actions";

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("buildGarageCasesToolbarCreate", () => {
  it("tạo nút chính và menu 2 nhóm Tra cứu / Thao tác khi đủ quyền", () => {
    const onCreate = vi.fn();
    const onOpenExport = vi.fn();
    const onOpenSync = vi.fn();
    const onOpenGuide = vi.fn();

    const create = buildGarageCasesToolbarCreate({
      t,
      canCreate: true,
      canSync: true,
      onCreate,
      onOpenExport,
      onOpenSync,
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
    expect(operate.items.map((i) => i.label)).toEqual([
      "Thêm phiếu dịch vụ",
      "Đồng bộ",
    ]);

    lookup.items[0].onClick?.();
    lookup.items[1].onClick?.();
    operate.items[1].onClick?.();
    expect(onOpenExport).toHaveBeenCalledTimes(1);
    expect(onOpenGuide).toHaveBeenCalledTimes(1);
    expect(onOpenSync).toHaveBeenCalledTimes(1);
  });

  it("chỉ còn nút dropdown Thao tác khi không có quyền tạo và đồng bộ", () => {
    const create = buildGarageCasesToolbarCreate({
      t,
      canCreate: false,
      canSync: false,
      onCreate: vi.fn(),
      onOpenExport: vi.fn(),
      onOpenSync: vi.fn(),
    });

    expect(create?.label).toBe("Thao tác");
    expect(create?.onClick).toBeUndefined();
    expect(create?.actions?.[0].items.map((i) => i.label)).toEqual([
      "Xuất Excel",
    ]);
    expect(create?.actions?.[1].hidden).toBe(true);
  });
});
