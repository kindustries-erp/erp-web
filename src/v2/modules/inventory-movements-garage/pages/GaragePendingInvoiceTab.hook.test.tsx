import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PendingReceiptLine } from "@/v2/core/goods-receipts";
import { useGaragePendingInvoiceTab } from "./GaragePendingInvoiceTab.hook";

const permission = vi.hoisted(() => ({ update: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: ({ action }: { action: string }) =>
    action.toUpperCase() === "READ" || permission.update,
}));

const t = (_key: string, fallback?: string) => fallback ?? _key;
const row = {
  lineId: "l1",
  receiptId: "r1",
  receiptNo: "PNK-1",
  itemCode: "PT-1",
  itemName: "Lọc dầu",
} as PendingReceiptLine;
const setup = () => renderHook(() => useGaragePendingInvoiceTab(t));
type Menu = { items: { label: string; onClick: () => void }[] }[];
const menuOf = (tab: ReturnType<typeof setup>["result"]["current"]["tab"]) =>
  (
    tab as unknown as { table: { rowActions: (r: unknown) => Menu } }
  ).table.rowActions(row)[0].items;

describe("useGaragePendingInvoiceTab", () => {
  beforeEach(() => {
    permission.update = true;
  });

  it("menu dòng: xem phiếu, chọn hóa đơn, chốt một dòng", () => {
    const { result } = setup();
    const menu = menuOf(result.current.tab);
    expect(menu.map((i) => i.label)).toEqual([
      "Xem phiếu nhập",
      "Chọn hóa đơn",
      "Chốt không có hóa đơn",
    ]);
    act(() => menu[1].onClick());
    expect(result.current.action).toEqual({
      type: "pickInvoice",
      receipt: { id: "r1", label: "PNK-1" },
    });
    act(() => menu[2].onClick());
    expect(result.current.action).toEqual({
      type: "confirmNoInvoice",
      lineIds: ["l1"],
    });
  });

  it("chọn nhiều dòng rồi chốt gửi đủ các dòng", () => {
    const { result } = setup();
    const table = () =>
      (
        result.current.tab as unknown as {
          table: {
            onSelectionChange: (keys: string[]) => void;
            toolbar: { bulkActions: Menu };
          };
        }
      ).table;
    act(() => table().onSelectionChange(["l1", "l2"]));
    act(() => table().toolbar.bulkActions[0].items[0].onClick());
    expect(result.current.action).toEqual({
      type: "confirmNoInvoice",
      lineIds: ["l1", "l2"],
    });
  });

  it("chỉ có quyền xem: không chọn dòng, không có lệnh ghi", () => {
    permission.update = false;
    const { result } = setup();
    expect(menuOf(result.current.tab).map((i) => i.label)).toEqual([
      "Xem phiếu nhập",
    ]);
  });
});
