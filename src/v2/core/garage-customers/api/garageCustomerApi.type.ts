import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  GarageCustomerFormValue,
  GarageCustomerRecord,
  GarageCustomerVehicle,
} from "../domain/garageCustomer";

/** Hợp đồng API của họ garage-customers (`/api/v2/garage-customers`). */
export interface GarageCustomerApi {
  list: (
    query: V2TableQuery,
  ) => Promise<{ items: GarageCustomerRecord[]; total: number }>;
  options: (params: V2FetchOptionsParams) => Promise<V2FetchOptionsResult>;
  get: (id: string) => Promise<GarageCustomerRecord>;
  create: (form: GarageCustomerFormValue) => Promise<GarageCustomerRecord>;
  update: (
    id: string,
    form: GarageCustomerFormValue,
  ) => Promise<GarageCustomerRecord>;
  remove: (id: string) => Promise<void>;
  /** Gợi ý theo phần SĐT (`912`, `0912`) hoặc tên. */
  suggest: (q: string, limit?: number) => Promise<GarageCustomerRecord[]>;
  /** Tra đúng SĐT (`84xxxxxxxxx`); không có trả `null`. */
  lookup: (phone: string) => Promise<GarageCustomerRecord | null>;
  vehicles: (id: string) => Promise<GarageCustomerVehicle[]>;
}
