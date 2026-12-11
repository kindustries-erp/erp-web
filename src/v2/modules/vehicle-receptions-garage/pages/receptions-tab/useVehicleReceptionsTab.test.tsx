import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ReceptionStatus,
  type ReceptionListItem,
} from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { getQuickActions } from "@/v2/shared/components/molecules/v2-table-row-actions/V2TableRowActions.helper";
import type {
  V2RowActionGroup,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import {
  RECEPTIONS_TAB_KEY,
  RECEPTIONS_TABLE_ID,
  useVehicleReceptionsTab,
} from "./useVehicleReceptionsTab";

const open = vi.fn();
const openNew = vi.fn();
const listQuery = vi.fn();
let canCreate = true;

vi.mock("../../api", () => ({
  useReceptionListQuery: (...args: unknown[]) => listQuery(...args),
  vehicleReceptionsGarageApi: { options: vi.fn() },
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => canCreate,
}));
vi.mock("../../hooks/useReceptionOpenParam", () => ({
  useReceptionOpenParam: () => ({ open, openNew }),
}));

const row = receptionDetail() as ReceptionListItem;

describe("useVehicleReceptionsTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    canCreate = true;
  });

  it("cấu hình bảng server, bấm Xem trên dòng thì mở phiếu", () => {
    const { result } = renderHook(() => useVehicleReceptionsTab());
    const tab = result.current;
    expect(tab.key).toBe(RECEPTIONS_TAB_KEY);
    expect(tab.kind).toBe("list");
    expect(tab.table.tableId).toBe(RECEPTIONS_TABLE_ID);
    expect(tab.table.mode).toBe("server");
    expect(tab.table.getRowKey?.(row)).toBe("r1");
    expect(tab.table.columns.length).toBeGreaterThan(0);

    const rowActions = tab.table.rowActions as (
      r: ReceptionListItem,
    ) => V2RowActionGroup[];
    getQuickActions(rowActions(row))[0].onClick();
    expect(open).toHaveBeenCalledWith("r1");
  });

  it("có quyền tạo thì có nút thêm mở phiếu mới", () => {
    const { result } = renderHook(() => useVehicleReceptionsTab());
    result.current.table.toolbar?.create?.onClick?.();
    expect(openNew).toHaveBeenCalled();
  });

  it("không có quyền tạo thì ẩn nút thêm", () => {
    canCreate = false;
    const { result } = renderHook(() => useVehicleReceptionsTab());
    expect(result.current.table.toolbar?.create).toBeUndefined();
  });

  it("chia nhóm Tra cứu / Thao tác / Cấu hình trong dropdown nút hành động", () => {
    const onOpenGuide = vi.fn();
    const { result } = renderHook(() =>
      useVehicleReceptionsTab({ onOpenGuide }),
    );
    const create = result.current.table.toolbar?.create;
    expect(create?.actions?.map((g) => g.groupLabel)).toEqual([
      "Tra cứu",
      "Thao tác",
      "Cấu hình",
    ]);
    create?.actions?.[0].items[0].onClick?.();
    expect(onOpenGuide).toHaveBeenCalledTimes(1);

    canCreate = false;
    const { result: readOnly } = renderHook(() =>
      useVehicleReceptionsTab({ onOpenGuide }),
    );
    expect(readOnly.current.table.toolbar?.create?.onClick).toBeUndefined();
    expect(readOnly.current.table.toolbar?.create?.label).toBe("Thao tác");
  });

  it("lọc nhanh theo trạng thái truyền status vào query danh sách", () => {
    const { result } = renderHook(() => useVehicleReceptionsTab());
    const query = { page: 1 } as unknown as V2TableQuery;
    result.current.useData(query);
    expect(listQuery).toHaveBeenLastCalledWith(
      query,
      undefined,
      expect.any(Function),
    );

    act(() =>
      result.current.table.toolbar?.filterGroup?.onChange(
        ReceptionStatus.RECEIVED,
      ),
    );
    expect(result.current.resetKey).toBe(ReceptionStatus.RECEIVED);
    result.current.useData(query);
    expect(listQuery).toHaveBeenLastCalledWith(
      query,
      ReceptionStatus.RECEIVED,
      expect.any(Function),
    );
  });

  it("double-click dòng mở chi tiết và có placeholder ô tìm kiếm", () => {
    const { result } = renderHook(() => useVehicleReceptionsTab());
    expect(result.current.table.selectOnRowClick).toBeUndefined();
    expect(result.current.table.toolbar?.search?.placeholder).toBe(
      "Tìm số phiếu, biển số, khách hàng, SĐT, dòng xe…",
    );
    result.current.table.onRowDoubleClick?.(row);
    expect(open).toHaveBeenCalledWith(row.id);
  });
});
