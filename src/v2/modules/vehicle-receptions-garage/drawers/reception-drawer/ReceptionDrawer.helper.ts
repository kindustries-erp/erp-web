import {
  VehicleBodyType,
  type ReceptionDetail,
  type ReceptionFormValue,
} from "@/v2/core/vehicle-receptions";
import { isV2PhoneComplete, toV2PhoneLocal } from "@/v2/shared/utils/v2Phone";

export const emptyReceptionForm = (): ReceptionFormValue => ({
  bodyType: VehicleBodyType.SEDAN_4D,
  caseId: null,
  customerId: null,
  customerCode: "",
  customerName: "",
  customerPhone: "",
  licensePlate: "",
  vehicleBrandName: "",
  vehicleModelName: "",
  odometerKm: null,
  fuelLevel: null,
  customerRequest: "",
  advisorNotes: "",
  testDriveConsent: true,
});

export const toReceptionForm = (
  d: ReceptionDetail | null | undefined,
): ReceptionFormValue =>
  d
    ? {
        bodyType: d.bodyType,
        caseId: d.caseId,
        customerId: d.customerId ?? null,
        customerCode: d.customerCode ?? "",
        customerName: d.customerName,
        customerPhone: toV2PhoneLocal(d.customerPhone),
        licensePlate: d.licensePlate,
        vehicleBrandName: d.vehicleBrandName ?? "",
        vehicleModelName: d.vehicleModelName ?? "",
        odometerKm: d.odometerKm,
        fuelLevel: d.fuelLevel,
        customerRequest: d.customerRequest ?? "",
        advisorNotes: d.advisorNotes ?? "",
        testDriveConsent: d.testDriveConsent,
      }
    : emptyReceptionForm();

/** Bắt buộc tên khách, biển số và đủ 9 số SĐT (phiếu cũ thiếu SĐT phải nhập lại mới lưu được). */
export const isReceptionFormValid = (f: ReceptionFormValue) =>
  !!f.customerName.trim() &&
  !!f.licensePlate.trim() &&
  isV2PhoneComplete(f.customerPhone);
