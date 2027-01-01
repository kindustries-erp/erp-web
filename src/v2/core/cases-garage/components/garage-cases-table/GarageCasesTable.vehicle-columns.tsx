import { headerFilter } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import type { GarageCaseListItem } from "../../cases";
import {
  formatModelYear,
  formatPayer,
  formatVehicleBrand,
  formatVehicleModel,
  GARAGE_CASE_VEHICLE_COLUMNS,
  GarageCasePayerCell,
  GarageCaseVehicleCell,
  type GarageCaseVehicleColumnKey,
  type GarageCaseVehicleFields,
} from "../../vehicle";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";

/** Record V2 đặt tên field khác V1, đổi về hình dạng mà helper xe dùng chung đọc. */
export const toVehicleFields = (
  row: GarageCaseListItem,
): GarageCaseVehicleFields => ({
  soKhung: row.chassisNumber,
  hangXeCode: row.vehicleBrandCode,
  hangXeName: row.vehicleBrandName,
  dongXeCode: row.vehicleModelCode,
  dongXeName: row.vehicleModelName,
  namSanXuat: row.manufactureYear,
  doiTuongThanhToanCode: row.payerCode,
  doiTuongThanhToanName: row.payerName,
});

/** Khóa cột V1 → khóa lọc/sắp xếp của API V2. */
const API_KEYS: Record<GarageCaseVehicleColumnKey, Key> = {
  soKhung: Key.CHASSIS_NUMBER,
  hangXe: Key.VEHICLE_BRAND,
  dongXe: Key.VEHICLE_MODEL,
  namSanXuat: Key.MANUFACTURE_YEAR,
  doiTuongThanhToan: Key.PAYER,
};

const VALUES: Record<
  Exclude<GarageCaseVehicleColumnKey, "doiTuongThanhToan">,
  (fields: GarageCaseVehicleFields) => string | null
> = {
  soKhung: (f) => f.soKhung?.trim() || null,
  hangXe: formatVehicleBrand,
  dongXe: formatVehicleModel,
  namSanXuat: formatModelYear,
};

export function buildGarageCaseVehicleColumns({
  t,
}: GarageCaseColumnContext): V2Column<GarageCaseListItem>[] {
  return GARAGE_CASE_VEHICLE_COLUMNS.map((config) => {
    const text = t(config.localeKey, config.defaultLabel);
    const { key } = config;
    return {
      key: API_KEYS[key],
      ...(key === "namSanXuat"
        ? {
            label: text,
            // Năm không được định dạng như số (tránh "2.020").
            filter: {
              valueType: ColumnValueType.NUMBER,
              showBlankOption: true,
              formatOptionLabel: (year: string) => year,
            },
          }
        : headerFilter(text, { showBlankOption: true })),
      size: config.size,
      mobileSlot: "hidden",
      cell: (row) => {
        const fields = toVehicleFields(row);
        return key === "doiTuongThanhToan" ? (
          <GarageCasePayerCell
            name={formatPayer(fields)}
            code={fields.doiTuongThanhToanCode}
          />
        ) : (
          <GarageCaseVehicleCell
            value={VALUES[key](fields)}
            mono={key === "soKhung"}
          />
        );
      },
    };
  });
}
