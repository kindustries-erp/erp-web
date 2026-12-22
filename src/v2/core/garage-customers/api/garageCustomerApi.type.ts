import type {
  V2FetchOptionsParams,
  V2FetchOptionsResult,
  V2TableQuery,
} from "@/v2/shared/types/v2-table";
import type {
  GarageCustomerFormValue,
  GarageCustomerRecord,
  GarageCustomerType,
  GarageCustomerVehicle,
} from "../domain/garageCustomer";

/** Hợp đồng API của họ customers-garage (`/api/v2/customers-garage`). */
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
  /** Gợi ý theo phần SĐT (`912`, `0912`) hoặc tên; có `customerType` thì chỉ khách loại đó. */
  suggest: (
    q: string,
    limit?: number,
    customerType?: GarageCustomerType,
  ) => Promise<GarageCustomerRecord[]>;
  /** Tra đúng SĐT (`84xxxxxxxxx`); không có trả `null`. */
  lookup: (phone: string) => Promise<GarageCustomerRecord | null>;
  vehicles: (id: string) => Promise<GarageCustomerVehicle[]>;
}
