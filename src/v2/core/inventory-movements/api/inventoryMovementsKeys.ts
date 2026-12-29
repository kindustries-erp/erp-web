import type { V2TableQuery } from "@/v2/shared/types/v2-table";

/** Khóa React Query của một họ kho; `base` do module truyền vào */
export const createInventoryMovementsKeys = (base: readonly string[]) => ({
  all: base,
  vouchers: (query: V2TableQuery, type?: string) =>
    [...base, "vouchers", type ?? "ALL", query] as const,
  voucher: (type: string, id: string) =>
    [...base, "voucher", type, id] as const,
  balances: (query: V2TableQuery, tab: string, warehouseId?: string) =>
    [...base, "balances", tab, warehouseId ?? "", query] as const,
  warehouses: () => [...base, "warehouses"] as const,
  itemWarehouses: (itemCode: string) =>
    [...base, "item-warehouses", itemCode] as const,
  transactions: (
    itemCode: string,
    page: number,
    costingMethod?: string,
    dateFrom?: string,
    dateTo?: string,
    warehouseId?: string,
  ) =>
    [
      ...base,
      "transactions",
      itemCode,
      page,
      costingMethod ?? "WEIGHTED_AVG",
      dateFrom ?? "",
      dateTo ?? "",
      warehouseId ?? "",
    ] as const,
  counts: (scope: "vouchers" | "balances", warehouseId?: string) =>
    [...base, "counts", scope, ...(warehouseId ? [warehouseId] : [])] as const,
});

export type InventoryMovementsKeys = ReturnType<
  typeof createInventoryMovementsKeys
>;
