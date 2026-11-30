import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import type { GarageCaseDetail } from "../../../cases";

type Translate = (key: string, fallback: string) => string;

const text = (value: string | null | undefined) => value?.trim() || "—";

const kilometres = (value: number | null | undefined) =>
  value === null || value === undefined
    ? "—"
    : `${value.toLocaleString("vi-VN")} km`;

const labelOf = (t: Translate) => (key: string, fallback: string) => ({
  key,
  label: t(`v2.garageCases.quote.info.${key}`, fallback),
});

/** Cùng mã khách ở hai tài khoản KGara là hai khách khác nhau nên mã luôn kèm tài khoản. */
const customerCode = ({ customerCode, accountKey }: GarageCaseDetail) => {
  const code = customerCode?.trim();
  if (!code) return "—";
  return accountKey ? `${code} (${accountKey})` : code;
};

export function buildGarageQuoteCustomerRows(
  t: Translate,
  record: GarageCaseDetail,
): DrawerRowConfig[] {
  const row = labelOf(t);
  const quote = record.quoteDetail;
  return [
    { ...row("customer", "Khách hàng"), value: text(record.customerName) },
    { ...row("customerCode", "Mã khách"), value: customerCode(record) },
    { ...row("address", "Địa chỉ"), value: text(quote?.customerAddress) },
    { ...row("taxCode", "Mã số thuế"), value: text(quote?.taxCode) },
    { ...row("driverName", "Tên lái xe"), value: text(quote?.driverName) },
    { ...row("phone", "Điện thoại"), value: text(quote?.customerPhone) },
    {
      ...row("serviceRequest", "Yêu cầu dịch vụ"),
      value: text(record.requestDescription),
      multiline: true,
    },
  ];
}

export function buildGarageQuoteVehicleRows(
  t: Translate,
  record: GarageCaseDetail,
): DrawerRowConfig[] {
  const row = labelOf(t);
  const quote = record.quoteDetail;
  const model = [record.vehicleBrandName, record.vehicleModelName]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  const year = record.manufactureYear ? ` (${record.manufactureYear})` : "";
  return [
    { ...row("plate", "Biển số xe"), value: text(record.licensePlate) },
    { ...row("model", "Hãng / dòng"), value: model ? `${model}${year}` : "—" },
    { ...row("odometer", "Số km"), value: kilometres(quote?.odometerKm) },
    {
      ...row("previousOdometer", "Số km lần trước"),
      value: kilometres(quote?.previousOdometerKm),
    },
    { ...row("chassis", "Số VIN"), value: text(record.chassisNumber) },
    { ...row("engine", "Số máy"), value: text(quote?.engineNumber) },
  ];
}
