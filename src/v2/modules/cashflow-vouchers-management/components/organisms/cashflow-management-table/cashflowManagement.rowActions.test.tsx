import { describe, expect, it, vi } from "vitest";
import type { CashflowManagementRow } from "../../../api/dtos/cashflowManagement.dto";
import { buildCashflowManagementRowActions } from "./cashflowManagement.rowActions";

const t = (key: string, fallback?: string) => fallback ?? key;

const row = {
  id: "v1",
  voucherCode: "BK-001",
  referenceNumber: "REF-001",
  sourceType: "BANK",
} as unknown as CashflowManagementRow;

describe("buildCashflowManagementRowActions", () => {
  it("chia 3 nhóm Tra cứu, Thao tác, Tiện ích khi đủ quyền", () => {
    const onOpenDetail = vi.fn();
    const onOpenMiniView = vi.fn();
    const onCopyCode = vi.fn();
    const onOpenExport = vi.fn();
    const onOpenReconcile = vi.fn();

    const groups = buildCashflowManagementRowActions({
      t,
      canUpdate: true,
      canReadInvoices: true,
      canReconcile: true,
      onOpenDetail,
      onOpenMiniView,
      onCopyCode,
      onOpenExport,
      onOpenReconcile,
    })(row);

    expect(groups.map((g) => g.groupLabel)).toEqual([
      "Tra cứu",
      "Thao tác",
      "Tiện ích",
    ]);
    expect(groups[0]!.items.map((i) => i.label)).toEqual([
      "Chi tiết giao dịch",
      "Mở Mini View",
      "Đối soát & liên kết hóa đơn",
      "Lịch sử cấn trừ",
      "Sao chép mã giao dịch",
    ]);
    expect(groups[1]!.items.map((i) => i.label)).toEqual([
      "Chỉnh sửa nhãn quản lý",
    ]);
    expect(groups[2]!.items.map((i) => i.label)).toEqual([
      "Xuất Excel",
      "Đối soát tự động",
    ]);

    groups[0]!.items[1]!.onClick();
    expect(onOpenMiniView).toHaveBeenCalledWith(row);

    groups[0]!.items[2]!.onClick();
    expect(onOpenDetail).toHaveBeenCalledWith(row, {
      tab: "netoff",
      mode: "view",
    });

    groups[0]!.items[4]!.onClick();
    expect(onCopyCode).toHaveBeenCalledWith("REF-001");

    groups[1]!.items[0]!.onClick();
    expect(onOpenDetail).toHaveBeenCalledWith(row, {
      tab: "detail",
      mode: "edit",
    });
  });

  it("ẩn nhóm Thao tác, Lịch sử cấn trừ và Đối soát tự động khi thiếu quyền", () => {
    const groups = buildCashflowManagementRowActions({
      t,
      canUpdate: false,
      canReadInvoices: false,
      canReconcile: false,
      onOpenDetail: vi.fn(),
      onCopyCode: vi.fn(),
      onOpenExport: vi.fn(),
    })(row);

    expect(groups.map((g) => g.groupLabel)).toEqual(["Tra cứu", "Tiện ích"]);
    expect(groups[0]!.items.map((i) => i.label)).not.toContain(
      "Lịch sử cấn trừ",
    );
    expect(groups[1]!.items.map((i) => i.label)).toEqual(["Xuất Excel"]);
  });
});
