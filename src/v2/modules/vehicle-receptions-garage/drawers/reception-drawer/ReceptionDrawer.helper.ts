import {
  VehicleBodyType,
  type ReceptionDetail,
  type ReceptionFormValue,
} from "@/v2/core/vehicle-receptions";

export const emptyReceptionForm = (): ReceptionFormValue => ({
  bodyType: VehicleBodyType.SEDAN_4D,
  caseId: null,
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
        customerCode: d.customerCode ?? "",
        customerName: d.customerName,
        customerPhone: d.customerPhone ?? "",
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

export const isReceptionFormValid = (f: ReceptionFormValue) =>
  !!f.customerName.trim() && !!f.licensePlate.trim();
