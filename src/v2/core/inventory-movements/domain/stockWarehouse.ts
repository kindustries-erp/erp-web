/** Mục đích của kho: quyết định phiếu nào nhận vào, lấy ra ở kho đó */
export const STOCK_WAREHOUSE_PURPOSES = [
  "MAIN",
  "WORKSHOP",
  "DEFECT",
  "TRANSIT",
] as const;
export type StockWarehousePurpose = (typeof STOCK_WAREHOUSE_PURPOSES)[number];

/** Kho hàng đang chuyển do hệ thống tạo và quản lý, người dùng không tạo hay sửa */
export const EDITABLE_WAREHOUSE_PURPOSES = STOCK_WAREHOUSE_PURPOSES.filter(
  (purpose) => purpose !== "TRANSIT",
);

export interface StockWarehouse {
  id: string;
  branchId: string;
  branchName: string | null;
  code: string;
  name: string;
  purpose: StockWarehousePurpose;
  /** Kho nhận hàng mặc định của chi nhánh */
  isDefault: boolean;
  isActive: boolean;
  note: string | null;
  /** Số mã hàng đang có tồn trong kho */
  itemCount: number;
  qtyOnHand: number;
}

/** Số lượng của một mã hàng ở một kho */
export interface StockItemWarehouse {
  warehouseId: string;
  code: string;
  name: string;
  purpose: StockWarehousePurpose;
  branchId: string;
  branchName: string | null;
  qtyOnHand: number;
  qtyWithInvoice: number;
}

export interface StockWarehousePayload {
  /** Chỉ gửi khi tạo: kho không đổi được chi nhánh */
  branchId?: string;
  code: string;
  name: string;
  purpose: StockWarehousePurpose;
  isDefault: boolean;
  isActive: boolean;
  note: string | null;
}

/** Hợp đồng API kho; module cung cấp endpoint */
export interface StockWarehouseApi {
  list: () => Promise<StockWarehouse[]>;
  ofItem: (itemCode: string) => Promise<StockItemWarehouse[]>;
  create: (payload: StockWarehousePayload) => Promise<StockWarehouse>;
  update: (
    id: string,
    payload: StockWarehousePayload,
  ) => Promise<StockWarehouse>;
  remove: (id: string) => Promise<void>;
}

export interface StockWarehouseFormValue {
  branchId: string;
  branchName: string;
  code: string;
  name: string;
  purpose: StockWarehousePurpose;
  isDefault: boolean;
  isActive: boolean;
  note: string;
}

export type StockWarehouseFormError = "branchId" | "code" | "name";

export const toStockWarehouseForm = (
  row: StockWarehouse | null,
): StockWarehouseFormValue => ({
  branchId: row?.branchId ?? "",
  branchName: row?.branchName ?? "",
  code: row?.code ?? "",
  name: row?.name ?? "",
  purpose: row?.purpose ?? "WORKSHOP",
  isDefault: row?.isDefault ?? false,
  isActive: row?.isActive ?? true,
  note: row?.note ?? "",
});

export function validateStockWarehouseForm(
  form: StockWarehouseFormValue,
): StockWarehouseFormError | null {
  if (!form.branchId) return "branchId";
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(form.code.trim())) return "code";
  if (!form.name.trim()) return "name";
  return null;
}

export const toStockWarehousePayload = (
  form: StockWarehouseFormValue,
  creating: boolean,
): StockWarehousePayload => ({
  ...(creating && { branchId: form.branchId }),
  code: form.code.trim().toUpperCase(),
  name: form.name.trim(),
  purpose: form.purpose,
  // Chỉ kho chính mới làm kho nhận hàng mặc định
  isDefault: form.purpose === "MAIN" && form.isDefault,
  isActive: form.isActive,
  note: form.note.trim() || null,
});

/** Kho chọn được trên chứng từ: đang dùng, không phải kho hàng đang chuyển, đúng chi nhánh nếu có */
export const selectableWarehouses = (
  rows: readonly StockWarehouse[],
  branchId?: string | null,
): StockWarehouse[] =>
  rows.filter(
    (row) =>
      row.isActive &&
      row.purpose !== "TRANSIT" &&
      (!branchId || row.branchId === branchId),
  );
