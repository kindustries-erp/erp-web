import { toV2PhoneLocal } from "@/v2/shared/utils/v2Phone";

/**
 * Loại khách garage (khớp enum API, theo nhóm đối tác KGara): cá nhân dùng CCCD và ngày sinh,
 * các loại tổ chức (công ty, bảo hiểm, nhà cung cấp, nội bộ, gia công ngoài) dùng MST.
 */
export enum GarageCustomerType {
  INDIVIDUAL = "INDIVIDUAL",
  COMPANY = "COMPANY",
  INSURER = "INSURER",
  SUPPLIER = "SUPPLIER",
  INTERNAL = "INTERNAL",
  OUTSOURCE = "OUTSOURCE",
}

export const GARAGE_CUSTOMER_TYPES = [
  GarageCustomerType.INDIVIDUAL,
  GarageCustomerType.COMPANY,
  GarageCustomerType.INSURER,
  GarageCustomerType.SUPPLIER,
  GarageCustomerType.INTERNAL,
  GarageCustomerType.OUTSOURCE,
] as const;

/** Khách garage như API `/api/v2/customers-garage` trả về. `phone` dạng `84` + 9 số. */
export interface GarageCustomerRecord {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  /** `yyyy-MM-dd`. */
  birthDate: string | null;
  customerType: GarageCustomerType;
  /** CCCD 12 số, chỉ khách cá nhân. */
  identityNumber: string | null;
  /** MST, chỉ khách loại tổ chức. */
  taxCode: string | null;
  notes: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

/** Xe của khách, gom từ phiếu tiếp nhận và phiếu dịch vụ. */
export interface GarageCustomerVehicle {
  licensePlate: string;
  vehicleBrandName: string | null;
  vehicleModelName: string | null;
  receptionCount: number;
  caseCount: number;
  lastVisitAt: string | null;
}

/** Form tạo/sửa khách. `phoneLocal` là 9 số thuê bao (ô nhập có sẵn `+84`). */
export interface GarageCustomerFormValue {
  name: string;
  phoneLocal: string;
  email: string;
  address: string;
  /** `yyyy-MM-dd`, rỗng là chưa nhập. */
  birthDate: string;
  customerType: GarageCustomerType;
  identityNumber: string;
  taxCode: string;
  notes: string;
}

export const emptyGarageCustomerForm = (): GarageCustomerFormValue => ({
  name: "",
  phoneLocal: "",
  email: "",
  address: "",
  birthDate: "",
  customerType: GarageCustomerType.INDIVIDUAL,
  identityNumber: "",
  taxCode: "",
  notes: "",
});

export const toGarageCustomerForm = (
  r: GarageCustomerRecord,
): GarageCustomerFormValue => ({
  name: r.name,
  phoneLocal: toV2PhoneLocal(r.phone),
  email: r.email ?? "",
  address: r.address ?? "",
  birthDate: r.birthDate ?? "",
  customerType: r.customerType ?? GarageCustomerType.INDIVIDUAL,
  identityNumber: r.identityNumber ?? "",
  taxCode: r.taxCode ?? "",
  notes: r.notes ?? "",
});

/** Loại tổ chức (mọi loại trừ cá nhân): dùng MST, không có CCCD và ngày sinh. Khớp `ORGANIZATION_CUSTOMER_TYPES` của API. */
export const isCompanyCustomer = (type: GarageCustomerType) =>
  type !== GarageCustomerType.INDIVIDUAL;
