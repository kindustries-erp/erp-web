import {
  formatDateTimeParts,
  type V2LeadInfoConfig,
} from "@/v2/shared/components";
import type { GarageCaseListItem } from "../../cases";
import {
  formatVehicleBrand,
  formatVehicleModel,
  GARAGE_CASE_VEHICLE_COLUMNS,
  type GarageCaseVehicleColumnKey,
} from "../../vehicle";
import { resolveCaseStatusTextClass } from "../garage-case-status-badge/GarageCaseStatusBadge.helper";
import {
  GarageCaseColumnKey as Key,
  type GarageCaseColumnContext,
} from "./GarageCaseColumns.type";
import { caseCategoryLabel } from "./garageCaseClassification.helper";
import { toVehicleFields } from "./GarageCasesTable.vehicle-columns";

export const GARAGE_CASE_LEAD_INFO_MAX = 3;

const DATE_WIDTH = 78;
const day = (value?: string | null) => formatDateTimeParts(value)?.date;

/** Khối nổi bên trái của bảng phiếu: khóa và nhãn trùng cột gốc, không có cột tiền. */
export function buildGarageCaseLeadInfo({
  t,
  locale,
  categories,
}: Pick<
  GarageCaseColumnContext,
  "t" | "locale" | "categories"
>): V2LeadInfoConfig<GarageCaseListItem> {
  const label = (key: Key, fallback: string) =>
    t(`v2.garageCases.columns.${key}`, fallback);
  const vehicleLabel = (key: GarageCaseVehicleColumnKey) => {
    const column = GARAGE_CASE_VEHICLE_COLUMNS.find((c) => c.key === key)!;
    return t(column.localeKey, column.defaultLabel);
  };
  const statusClass = (row: GarageCaseListItem) =>
    resolveCaseStatusTextClass(row.statusName);

  return {
    max: GARAGE_CASE_LEAD_INFO_MAX,
    defaultKeys: [Key.CASE_CODE, Key.LICENSE_PLATE, Key.CUSTOMER],
    items: [
      {
        key: Key.CASE_CODE,
        label: label(Key.CASE_CODE, "Số chứng từ"),
        value: (row) => row.caseCode,
        className: (row) => `font-semibold ${statusClass(row) ?? ""}`,
        width: 118,
      },
      {
        key: Key.LICENSE_PLATE,
        label: label(Key.LICENSE_PLATE, "Biển số xe"),
        value: (row) => row.licensePlate,
        className: () => "font-semibold",
        width: 84,
      },
      {
        key: Key.CUSTOMER,
        label: label(Key.CUSTOMER, "Khách hàng"),
        value: (row) => row.customerName,
      },
      {
        key: Key.STATUS_NAME,
        label: label(Key.STATUS_NAME, "Trạng thái"),
        value: (row) => row.statusName,
        className: statusClass,
        width: 84,
      },
      {
        key: Key.VEHICLE_BRAND,
        label: vehicleLabel("hangXe"),
        value: (row) => formatVehicleBrand(toVehicleFields(row)),
        width: 96,
      },
      {
        key: Key.VEHICLE_MODEL,
        label: vehicleLabel("dongXe"),
        value: (row) => formatVehicleModel(toVehicleFields(row)),
        width: 96,
      },
      {
        key: Key.CASE_DATE,
        label: label(Key.CASE_DATE, "Ngày tiếp nhận"),
        value: (row) => day(row.receivedAt ?? row.issuedAt),
        width: DATE_WIDTH,
      },
      {
        key: Key.COMPLETED_AT,
        label: label(Key.COMPLETED_AT, "Ngày kết thúc"),
        value: (row) => day(row.completedAt),
        width: DATE_WIDTH,
      },
      {
        key: Key.CLASSIFICATION,
        label: label(Key.CLASSIFICATION, "Phân loại"),
        value: (row) => caseCategoryLabel(row, categories, locale),
        width: 110,
      },
    ],
  };
}
