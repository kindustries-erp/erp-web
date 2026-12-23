import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

export interface GarageItemOption {
  itemCode: string;
  itemName: string;
  unit?: string | null;
  /** Loại hàng theo tiền tố mã: DV (dịch vụ), PT, VT, VF... */
  itemType?: string | null;
  /** Dịch vụ gia công ngoài (GCN). */
  isOutsourced?: boolean;
  /** Đơn giá bán theo danh mục; `null` là chưa có giá. */
  unitPrice?: number | null;
  /** Giá mua theo danh mục (giá vốn); `null` là chưa có giá. */
  purchasePrice?: number | null;
}

/** Gợi ý mã hàng garage theo mã hoặc tên (tìm trên server, tối đa 15 dòng). */
export async function listGarageItemOptions(
  search: string,
): Promise<GarageItemOption[]> {
  const { data } = await v2HttpClient.get<{ items: GarageItemOption[] }>(
    "/api/v2/items-garage",
    { params: { search: search.trim(), page: 1, pageSize: 15 } },
  );
  return data.items;
}
