import type { V2SummaryMetric } from "@/v2/shared/types/v2-table";
import type { GarageItemEffectiveAccounts } from "../../domain/garageItem";

/** Hình dạng bản ghi và payload của `/api/v2/items-garage` (khớp backend, không phụ thuộc V1) */

export interface GarageItemDto {
  id: string;
  itemCode: string;
  itemName: string;
  unit?: string | null;
  itemType?: string | null;
  itemGroup?: string | null;
  /** Dịch vụ gia công ngoài (GCN) */
  isOutsourced?: boolean;
  /** Đơn giá bán; `null` là chưa có giá */
  unitPrice?: number | null;
  /** Giá mua (giá nhập); `null` là chưa có giá */
  purchasePrice?: number | null;
  inventoryAccountId?: string | null;
  revenueAccountId?: string | null;
  cogsAccountId?: string | null;
  effectiveAccounts?: GarageItemEffectiveAccounts | null;
  source?: string | null;
  isActive?: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Danh sách chuẩn v2: `items`, `pagination`, `summaries` */
export interface GarageItemListResultDto {
  items: GarageItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
  summaries?: Record<string, V2SummaryMetric | null>;
}

export interface ColumnOptionsResultDto {
  items: { label: string; value: string }[];
  total: number;
  next: number | null;
}

/** Backend bọc bản ghi đơn trong `{ message, data }` */
export interface GarageItemEnvelopeDto {
  message: string;
  data: GarageItemDto;
}

export interface GarageItemPayloadDto {
  /** Bỏ trống khi tạo mới thì server tự đặt mã theo loại hàng */
  itemCode?: string;
  itemName: string;
  unit?: string;
  itemType?: string;
  /** `null` là xóa nhóm */
  itemGroup: string | null;
  isOutsourced: boolean;
  /** `null` là xóa giá */
  unitPrice: number | null;
  purchasePrice: number | null;
  /** `null` là bỏ ghi đè, lấy theo nhóm */
  inventoryAccountId: string | null;
  revenueAccountId: string | null;
  cogsAccountId: string | null;
}
