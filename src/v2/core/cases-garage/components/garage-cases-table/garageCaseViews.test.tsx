import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2TablePreferencesStore } from "@/v2/shared/preferences/useV2TablePreferencesStore";
import { GarageCaseColumnKey as Key } from "./GarageCaseColumns.type";
import { buildGarageCaseColumns } from "./GarageCasesTable.columns";
import {
  GarageCaseViewKey,
  PREVIOUS_AUDIT_ORDER,
  garageCaseViewColumns,
} from "./garageCaseViews.config";
import {
  garageCaseColumnStorage,
  useGarageCaseTableViews,
} from "./useGarageCaseTableViews";
import { columnContext } from "./mocks/garageCaseColumns.fixture";

const ID = "garage-cases-test";
const visible = (view: GarageCaseViewKey) => {
  const { order, visibility } = garageCaseViewColumns(view);
  return order.filter((key) => visibility[key]);
};

beforeEach(() => useV2TablePreferencesStore.setState({ tables: {} }));

describe("chế độ xem của bảng phiếu dịch vụ", () => {
  it.each(Object.values(GarageCaseViewKey))(
    "view %s xếp đủ và đúng các cột của bảng",
    (view) => {
      const keys = buildGarageCaseColumns(columnContext()).map((c) => c.key);
      expect([...garageCaseViewColumns(view).order].sort()).toEqual(
        [...keys].sort(),
      );
    },
  );

  it("tổng quan theo bố cục KGara: bộ cột tiền thay doanh thu, chi phí, lợi nhuận", () => {
    expect(visible(GarageCaseViewKey.OVERVIEW)).toEqual([
      "statusName",
      "caseCode",
      "caseDate",
      "licensePlate",
      "vehicleModelName",
      "completedAt",
      "customer",
      "classification",
      "partsAmount",
      "serviceAmount",
      "discountAmount",
      "preTaxAmount",
      "vatAmount",
      "totalAmountWithTax",
      "einvoices",
      "vehicleBrandName",
      "voucherCustomerName",
      "dataWarnings",
    ]);
    for (const key of ["revenue", "cost", "profit", "margin"]) {
      expect(visible(GarageCaseViewKey.OVERVIEW)).not.toContain(key);
    }
  });

  it("hiệu quả kinh doanh: cột nhận diện và bốn cột lãi, không có tổng phải thu", () => {
    expect(visible(GarageCaseViewKey.BUSINESS)).toEqual([
      "statusName",
      "caseCode",
      "caseDate",
      "licensePlate",
      "vehicleModelName",
      "completedAt",
      "customer",
      "classification",
      "revenue",
      "cost",
      "profit",
      "margin",
      "vehicleBrandName",
      "dataWarnings",
    ]);
  });

  it("đối soát không còn cột lãi, ẩn bộ cột tiền; tất cả cột đặt bộ cột tiền trước doanh thu", () => {
    const audit = visible(GarageCaseViewKey.AUDIT);
    for (const key of [Key.REVENUE, Key.COST, Key.PROFIT, Key.MARGIN]) {
      expect(audit).not.toContain(key);
    }
    expect(audit).toContain(Key.VEHICLE_BRAND);
    expect(audit).not.toContain(Key.VOUCHER_CUSTOMER);
    expect(audit).not.toContain(Key.PARTS_AMOUNT);
    expect(audit).not.toContain(Key.VAT_AMOUNT);
    const all = visible(GarageCaseViewKey.ALL_COLUMNS);
    expect(all.indexOf(Key.VAT_AMOUNT)).toBeLessThan(all.indexOf(Key.REVENUE));
    expect(all.indexOf(Key.PARTS_AMOUNT)).toBeGreaterThan(
      all.indexOf(Key.UPDATED_AT),
    );
  });

  it("đối soát: Thuế GTGT, Số hóa đơn ngay sau Trạng thái, còn lại xếp như Tổng quan và HQKD", () => {
    const keys = visible(GarageCaseViewKey.AUDIT);
    expect(keys.slice(0, 3)).toEqual([
      Key.STATUS_NAME,
      Key.VAT,
      Key.INVOICE_NUMBERS,
    ]);
    const lead = keys
      .slice(0, 9)
      .filter((key) => key !== Key.VAT && key !== Key.INVOICE_NUMBERS);
    expect(lead).toEqual(visible(GarageCaseViewKey.OVERVIEW).slice(0, 7));
    expect(lead).toEqual(visible(GarageCaseViewKey.BUSINESS).slice(0, 7));
    expect(keys[9]).toBe(Key.CUSTOMER_RECEIVABLE);
    expect(keys.slice(-3)).toEqual([
      Key.EINVOICES,
      Key.VEHICLE_BRAND,
      Key.DATA_WARNINGS,
    ]);
  });

  it("đối soát: chỉ đổi thứ tự, không thêm bớt cột hiện", () => {
    const { visibility } = garageCaseViewColumns(GarageCaseViewKey.AUDIT);
    const before = PREVIOUS_AUDIT_ORDER.filter((key) => visibility[key]);
    const after = visible(GarageCaseViewKey.AUDIT);
    expect(after).toHaveLength(24);
    expect([...after].sort()).toEqual([...before].sort());
  });

  it("đối soát: 4 cột tách phải trả ngay trước Tổng phải trả; Tổng quan, HQKD ẩn", () => {
    const keys = visible(GarageCaseViewKey.AUDIT);
    const at = keys.indexOf(Key.PAYABLE_PROGRESS);
    expect(keys.slice(at - 4, at)).toEqual([
      Key.PAYABLE_PARTS,
      Key.PAYABLE_OUTSOURCE,
      Key.PAYABLE_COMMISSION,
      Key.PAYABLE_OTHER,
    ]);
    for (const view of [
      GarageCaseViewKey.OVERVIEW,
      GarageCaseViewKey.BUSINESS,
    ]) {
      expect(visible(view)).not.toContain(Key.PAYABLE_PARTS);
    }
  });

  it("đối soát: ẩn phân loại", () => {
    expect(visible(GarageCaseViewKey.AUDIT)).not.toContain(Key.CLASSIFICATION);
  });

  it("Thu dư, Chi dư: ẩn ở Tổng quan, hiện ở Đối soát và Tất cả cột", () => {
    for (const key of ["overCollectedAmount", "overPaidAmount"]) {
      expect(visible(GarageCaseViewKey.OVERVIEW)).not.toContain(key);
      expect(visible(GarageCaseViewKey.AUDIT)).toContain(key);
      expect(visible(GarageCaseViewKey.ALL_COLUMNS)).toContain(key);
    }
    expect(visible(GarageCaseViewKey.AUDIT)).toContain("dataWarnings");
  });

  it("tất cả cột: chỉ ẩn Kỳ; mọi view đều ẩn Kỳ", () => {
    expect(visible(GarageCaseViewKey.ALL_COLUMNS)).toHaveLength(
      Object.values(Key).length - 1,
    );
    for (const view of Object.values(GarageCaseViewKey)) {
      expect(visible(view)).not.toContain(Key.PERIOD_DATE);
    }
  });
});

describe("cấu hình cột ban đầu và trạng thái view", () => {
  it("chưa lưu gì thì dùng tổng quan, giữ độ rộng đã lưu", () => {
    v2ColumnPreferencesStorage.save(ID, {
      order: [],
      visibility: {},
      sizing: { revenue: 200 },
    });
    expect(garageCaseColumnStorage.load(ID)).toEqual({
      ...garageCaseViewColumns(GarageCaseViewKey.OVERVIEW),
      sizing: { revenue: 200 },
    });
  });

  it("đã có cấu hình cột theo bố cục mới thì không ghi đè", () => {
    const saved = {
      order: ["einvoices", "cost"],
      visibility: { cost: false },
      sizing: {},
    };
    v2ColumnPreferencesStorage.save(ID, saved);
    expect(garageCaseColumnStorage.load(ID)).toEqual(saved);
  });

  it("cấu hình cột cũ (chưa có khóa Phải thu KH mới) reset về view một lần, giữ độ rộng và view tùy chỉnh", () => {
    const preset = {
      activeKey: "mine",
      customViews: [
        {
          key: "mine",
          label: "Của tôi",
          baseKey: GarageCaseViewKey.OVERVIEW,
          visibility: { revenue: true },
          order: ["revenue"],
        },
      ],
    };
    v2ViewPresetStorage.save(ID, preset);
    v2ColumnPreferencesStorage.save(ID, {
      order: ["caseDate", "voucherCustomerName", "revenue", "cost"],
      visibility: { revenue: true, cost: true },
      sizing: { caseDate: 150 },
    });
    expect(garageCaseColumnStorage.load(ID)).toEqual({
      ...garageCaseViewColumns(GarageCaseViewKey.OVERVIEW),
      sizing: { caseDate: 150 },
    });
    expect(v2ViewPresetStorage.load(ID)).toEqual(preset);
  });

  describe("bảng đã lưu theo thứ tự cũ của Đối soát", () => {
    const { visibility, order } = garageCaseViewColumns(
      GarageCaseViewKey.AUDIT,
    );
    const saved = {
      order: [...PREVIOUS_AUDIT_ORDER],
      visibility: { ...visibility, [Key.VEHICLE_MODEL]: false },
      sizing: { [Key.CUSTOMER]: 320 },
    };
    const open = (activeKey: string, columns = saved) => {
      v2ViewPresetStorage.save(ID, { activeKey, customViews: [] });
      v2ColumnPreferencesStorage.save(ID, columns);
      return garageCaseColumnStorage.load(ID);
    };

    it("chưa tự kéo cột: nhận thứ tự mới, giữ cột đã ẩn và độ rộng", () => {
      expect(open(GarageCaseViewKey.AUDIT)).toEqual({ ...saved, order });
    });

    it("bảng không có đủ mọi cột vẫn nhận ra thứ tự cũ", () => {
      const partial = {
        ...saved,
        order: saved.order.filter((key) => key !== Key.PROFIT),
      };
      expect(open(GarageCaseViewKey.AUDIT, partial)?.order).toEqual(order);
    });

    it("đã tự kéo cột: giữ nguyên", () => {
      const [first, second, ...rest] = PREVIOUS_AUDIT_ORDER;
      const dragged = { ...saved, order: [second, first, ...rest] };
      expect(open(GarageCaseViewKey.AUDIT, dragged)).toEqual(dragged);
    });

    it("đang ở view khác hoặc view tùy chỉnh: giữ nguyên", () => {
      expect(open(GarageCaseViewKey.ALL_COLUMNS)).toEqual(saved);
      expect(open("mine")).toEqual(saved);
    });
  });

  it("view tùy chỉnh đã chọn: trang nhận view nền của nó", () => {
    v2ViewPresetStorage.save(ID, {
      activeKey: "mine",
      customViews: [
        {
          key: "mine",
          label: "Của tôi",
          baseKey: GarageCaseViewKey.AUDIT,
          visibility: {},
          order: [],
        },
      ],
    });
    const { result } = renderHook(() => useGarageCaseTableViews(ID));
    expect(result.current.viewModes.activeKey).toBe(GarageCaseViewKey.AUDIT);
  });

  it("đổi view cập nhật trạng thái, bỏ qua khóa lạ", () => {
    const { result } = renderHook(() => useGarageCaseTableViews(ID));
    act(() => result.current.viewModes.onSelect("all_columns"));
    act(() => result.current.viewModes.onSelect("khong_co"));
    expect(result.current.viewModes.activeKey).toBe("all_columns");
    expect(result.current.viewModes.items.map((i) => i.label)).toEqual([
      "Tổng quan",
      "Đối soát",
      "Hiệu quả kinh doanh",
      "Tất cả cột",
    ]);
  });
});
