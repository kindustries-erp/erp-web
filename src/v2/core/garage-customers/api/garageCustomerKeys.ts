import type { V2TableQuery } from "@/v2/shared/types/v2-table";

/**
 * Khóa React Query của họ garage-customers. `base` do module truyền vào để giữ khóa cache riêng của module.
 */
export const createGarageCustomerKeys = (base: readonly string[]) => {
  const all = base;
  return {
    all,
    list: (query: V2TableQuery) => [...all, "list", query] as const,
    detail: (id: string) => [...all, "detail", id] as const,
    vehicles: (id: string) => [...all, "vehicles", id] as const,
    /** Phiếu dịch vụ và công nợ của khách (`cases-garage/by-garage-customer`). */
    cases: (id: string, params: object) =>
      [...all, "cases", id, params] as const,
    /** Phiếu tiếp nhận xe của khách. */
    receptions: (id: string, query: V2TableQuery) =>
      [...all, "receptions", id, query] as const,
  };
};

export type GarageCustomerKeys = ReturnType<typeof createGarageCustomerKeys>;

/** Khóa dùng chung của ô SĐT trên form phiếu (gợi ý và tra đúng số). */
export const garageCustomerPhoneKeys = {
  all: ["v2-garage-customers-phone"] as const,
  suggest: (q: string) => ["v2-garage-customers-phone", "suggest", q] as const,
  /** Gợi ý theo tên khách (ô Khách hàng trên phiếu). */
  nameSuggest: (q: string, customerType?: string) =>
    [
      "v2-garage-customers-phone",
      "name-suggest",
      q,
      customerType ?? "",
    ] as const,
  lookup: (phone: string) =>
    ["v2-garage-customers-phone", "lookup", phone] as const,
};
