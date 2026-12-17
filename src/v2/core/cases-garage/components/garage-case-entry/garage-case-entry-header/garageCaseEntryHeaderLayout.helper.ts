import type { V2DrawerFieldItem } from "@/v2/shared/components";

/** Thứ tự field trong section Thông tin xe. */
const VEHICLE_ROW_ORDER: readonly string[] = [
  "licensePlate",
  "chassisNumber",
  "engineNumber",
  "vehicleBrandName",
  "vehicleModelName",
  "manufactureYear",
  "odometerKm",
  "previousOdometerKm",
  "diagnosis",
];
const VEHICLE_ORDER_INDEX = new Map(
  VEHICLE_ROW_ORDER.map((key, idx) => [key, idx]),
);

/** Xếp field xe theo thứ tự; lưới có SĐT (section khách) thì giữ nguyên. */
export const orderVehicleFields = (
  items: V2DrawerFieldItem[],
): V2DrawerFieldItem[] => {
  if (items.some((item) => item.key === "customerPhone")) return items;
  return [...items].sort((a, b) => {
    const ia = VEHICLE_ORDER_INDEX.get(a.key) ?? Number.MAX_SAFE_INTEGER;
    const ib = VEHICLE_ORDER_INDEX.get(b.key) ?? Number.MAX_SAFE_INTEGER;
    return ia - ib;
  });
};
