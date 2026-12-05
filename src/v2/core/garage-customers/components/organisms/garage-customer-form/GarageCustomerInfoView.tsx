import {
  DrawerSection,
  formatDisplayDate,
  V2DrawerRowList,
  type DrawerRowConfig,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import type { GarageCustomerRecord } from "../../../domain/garageCustomer";

export interface GarageCustomerInfoViewProps {
  record: GarageCustomerRecord;
}

const k = (key: string) => `v2.garageCustomersPage.columns.${key}`;

/** Chế độ xem thông tin khách: nhãn - giá trị, không dựng ô nhập. */
export function GarageCustomerInfoView({
  record,
}: GarageCustomerInfoViewProps) {
  const { t } = useV2Translation();
  const phone = formatV2Phone(record.phone);
  const rows: DrawerRowConfig[] = [
    {
      key: "code",
      label: t(k("code"), "Mã khách"),
      value: record.code,
      copyable: true,
    },
    { key: "name", label: t(k("name"), "Tên khách hàng"), value: record.name },
    {
      key: "phone",
      label: t(k("phone"), "Số điện thoại"),
      value: phone || "—",
      copyable: Boolean(phone),
      copyText: phone,
    },
    {
      key: "email",
      label: t(k("email"), "Email"),
      value: record.email || "—",
      copyable: Boolean(record.email),
    },
    {
      key: "birthDate",
      label: t(k("birthDate"), "Ngày sinh"),
      value: formatDisplayDate(record.birthDate) || "—",
    },
    {
      key: "taxCode",
      label: t(k("taxCode"), "Mã số thuế"),
      value: record.taxCode || "—",
      copyable: Boolean(record.taxCode),
    },
    {
      key: "address",
      label: t(k("address"), "Địa chỉ"),
      value: record.address || "—",
      multiline: true,
    },
    {
      key: "notes",
      label: t(k("notes"), "Ghi chú"),
      value: record.notes || "—",
      multiline: true,
    },
  ];
  return (
    <DrawerSection
      title={t(
        "v2.garageCustomersPage.drawer.identity",
        "Thông tin khách hàng",
      )}
    >
      <V2DrawerRowList rows={rows} />
    </DrawerSection>
  );
}
