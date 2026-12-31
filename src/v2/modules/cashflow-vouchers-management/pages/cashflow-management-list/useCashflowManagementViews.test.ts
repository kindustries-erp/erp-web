import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import "../../cashflowManagement.locale";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2TablePreferencesStore } from "@/v2/shared/preferences/useV2TablePreferencesStore";
import {
  readCashflowManagementView,
  useCashflowManagementViews,
} from "./useCashflowManagementViews";

const BANK = "v2-cashflow-management-bank";

describe("useCashflowManagementViews", () => {
  beforeEach(() => useV2TablePreferencesStore.setState({ tables: {} }));

  it("chưa chỉnh gì thì mở Tổng quan; chỉ kéo rộng cột cũng vậy", () => {
    expect(readCashflowManagementView(BANK)).toBe("overview");
    v2ColumnPreferencesStorage.save(BANK, {
      visibility: {},
      order: [],
      sizing: { description: 400 },
    });
    expect(readCashflowManagementView(BANK)).toBe("overview");
  });

  it("đã tự ẩn hoặc sắp cột mà chưa chọn chế độ thì mở Tất cả cột", () => {
    v2ColumnPreferencesStorage.save(BANK, {
      visibility: { balance: false },
      order: [],
      sizing: {},
    });
    expect(readCashflowManagementView(BANK)).toBe("all_columns");
  });

  it("đã chọn thì theo lựa chọn; view tùy chỉnh lấy view nền", () => {
    v2ViewPresetStorage.save(BANK, { customViews: [], activeKey: "reconcile" });
    expect(readCashflowManagementView(BANK)).toBe("reconcile");
    v2ViewPresetStorage.save(BANK, {
      activeKey: "mine",
      customViews: [
        {
          key: "mine",
          label: "Của tôi",
          baseKey: "all_columns",
          visibility: {},
          order: [],
        },
      ],
    });
    expect(readCashflowManagementView(BANK)).toBe("all_columns");
  });

  it("đổi chế độ của sao kê không đụng sổ quỹ; bỏ qua khóa lạ", () => {
    const { result } = renderHook(() => useCashflowManagementViews());
    expect(
      result.current.viewModesOf("BANK").items.map((item) => item.label),
    ).toEqual(["Tổng quan", "Đối soát hóa đơn", "Tất cả cột"]);
    act(() => result.current.viewModesOf("BANK").onSelect("reconcile"));
    act(() => result.current.viewModesOf("BANK").onSelect("khac"));
    expect(result.current.views).toEqual({
      BANK: "reconcile",
      CASH: "overview",
    });
  });
});
