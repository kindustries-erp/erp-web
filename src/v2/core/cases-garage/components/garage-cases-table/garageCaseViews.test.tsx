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

  it("đối soát: Ngày kết thúc sau Dòng xe, Hãng xe ngay trước Cảnh báo", () => {
    const keys = visible(GarageCaseViewKey.AUDIT);
    expect(keys.slice(0, 5)).toEqual([
      Key.CASE_DATE,
      Key.CASE_CODE,
      Key.LICENSE_PLATE,
      Key.VEHICLE_MODEL,
      Key.COMPLETED_AT,
    ]);
    expect(keys.slice(-2)).toEqual([Key.VEHICLE_BRAND, Key.DATA_WARNINGS]);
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

  it("đối soát: thu chi lên trước, ẩn phân loại", () => {
    const keys = visible(GarageCaseViewKey.AUDIT);
    expect(keys.indexOf(Key.REMAINING_PAYABLE)).toBeLessThan(
      keys.indexOf(Key.INVOICE_NUMBERS),
    );
    expect(keys).not.toContain(Key.CLASSIFICATION);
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
