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

  it("tổng quan: tách biển số xe, thêm số hóa đơn trước thuế GTGT, đưa Cảnh báo xuống cuối", () => {
    expect(visible(GarageCaseViewKey.OVERVIEW)).toEqual([
      "caseDate",
      "completedAt",
      "caseCode",
      "licensePlate",
      "vehicleInfo",
      "customer",
      "statusName",
      "classification",
      "invoiceNumbers",
      "hasInvoice",
      "revenue",
      "cost",
      "profit",
      "margin",
      "totalAmountWithTax",
      "costProgress",
      "dataWarnings",
    ]);
  });

  it("đối soát: thu chi lên trước, ẩn phân loại và biên lãi", () => {
    const keys = visible(GarageCaseViewKey.AUDIT);
    expect(keys.indexOf(Key.REMAINING_PAYABLE)).toBeLessThan(
      keys.indexOf(Key.REVENUE),
    );
    expect(keys).not.toContain(Key.CLASSIFICATION);
    expect(keys).not.toContain(Key.MARGIN);
  });

  it("Thu dư, Chi dư: ẩn ở Tổng quan, hiện ở Đối soát và Tất cả cột", () => {
    for (const key of ["overCollectedAmount", "overPaidAmount"]) {
      expect(visible(GarageCaseViewKey.OVERVIEW)).not.toContain(key);
      expect(visible(GarageCaseViewKey.AUDIT)).toContain(key);
      expect(visible(GarageCaseViewKey.ALL_COLUMNS)).toContain(key);
    }
    expect(visible(GarageCaseViewKey.AUDIT)).toContain("dataWarnings");
  });

  it("tất cả cột: không ẩn cột nào", () => {
    expect(visible(GarageCaseViewKey.ALL_COLUMNS)).toHaveLength(
      Object.values(Key).length,
    );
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

  it("đã có cấu hình cột thì không ghi đè", () => {
    const saved = { order: [], visibility: { cost: false }, sizing: {} };
    v2ColumnPreferencesStorage.save(ID, saved);
    expect(garageCaseColumnStorage.load(ID)).toEqual(saved);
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
      "Tất cả cột",
    ]);
  });
});
