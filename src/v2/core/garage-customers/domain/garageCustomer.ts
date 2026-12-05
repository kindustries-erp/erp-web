import { toV2PhoneLocal } from "@/v2/shared/utils/v2Phone";

/** Khách garage như API `/api/v2/garage-customers` trả về. `phone` dạng `84` + 9 số. */
export interface GarageCustomerRecord {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string | null;
  address: string | null;
  /** `yyyy-MM-dd`. */
  birthDate: string | null;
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
  taxCode: string;
  notes: string;
}

export const emptyGarageCustomerForm = (): GarageCustomerFormValue => ({
  name: "",
  phoneLocal: "",
  email: "",
  address: "",
  birthDate: "",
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
  taxCode: r.taxCode ?? "",
  notes: r.notes ?? "",
});
