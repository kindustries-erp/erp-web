import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import type { GarageCaseListItem } from "../../../cases";
import { buildVehicleInfoRows } from "../../../vehicle";
import { formatDocumentDate } from "../../garage-case-financials";

type Translate = (key: string, fallback: string) => string;

const K = "v2.garageCaseSidePanel.general.";
const EMPTY = "—";

/** Giá trị kèm mã phụ (hoặc nhãn tài khoản KGara). */
function ValueWithCode({ value, code }: { value: string; code: string }) {
  return (
    <V2Stack className="flex-row flex-wrap items-center justify-end gap-1.5">
      <V2Text as="span" variant="body-sm" weight="medium">
        {value}
      </V2Text>
      <V2Text as="span" variant="caption" color="muted" className="font-mono">
        {code}
      </V2Text>
    </V2Stack>
  );
}

const withCode = (value: string | null, code: string | null) => {
  if (!value) return EMPTY;
  return code ? <ValueWithCode value={value} code={code} /> : value;
};

export function buildGarageCaseGeneralRows(
  t: Translate,
  record: GarageCaseListItem,
): DrawerRowConfig[] {
  const row = (
    key: string,
    fallback: string,
    value: DrawerRowConfig["value"],
    extra: Partial<DrawerRowConfig> = {},
  ): DrawerRowConfig => ({
    key,
    label: t(`${K}${key}`, fallback),
    value: value || EMPTY,
    ...extra,
  });
  const vehicle = buildVehicleInfoRows({
    soKhung: record.chassisNumber,
    hangXeCode: record.vehicleBrandCode,
    hangXeName: record.vehicleBrandName,
    dongXeCode: record.vehicleModelCode,
    dongXeName: record.vehicleModelName,
    namSanXuat: record.manufactureYear,
    doiTuongThanhToanCode: record.payerCode,
    doiTuongThanhToanName: record.payerName,
  });
  const source = record.customerSourceName || record.customerSourceCode;

  return [
    row("caseCode", "Số chứng từ", record.caseCode, { copyable: true }),
    row("plate", "Biển số xe", record.licensePlate),
    // Cùng mã khách ở hai tài khoản KGara là hai khách khác nhau: luôn hiện tài khoản.
    row(
      "customer",
      "Khách hàng",
      <V2Stack className="flex-row flex-wrap items-center justify-end gap-1.5">
        <V2Text as="span" variant="body-sm" weight="medium">
          {record.customerName || EMPTY}
        </V2Text>
        <V2Badge variant="outline" size="xs">
          {record.accountKey}
        </V2Badge>
      </V2Stack>,
      { multiline: 3 },
    ),
    row("voucherCustomer", "Tên trên phiếu", record.voucherCustomerName, {
      multiline: true,
      hidden:
        !record.voucherCustomerName ||
        record.voucherCustomerName === record.customerName,
    }),
    ...vehicle.map((item) => ({
      key: item.key,
      label: t(item.localeKey, item.defaultLabel),
      value: withCode(item.value, item.code),
      multiline: true as const,
    })),
    row("status", "Trạng thái", record.statusName),
    row("issuedAt", "Ngày phát sinh", formatDocumentDate(record.issuedAt)),
    row(
      "source",
      "Nguồn gốc xe (KGara)",
      withCode(
        source,
        record.customerSourceName ? record.customerSourceCode : null,
      ),
      { multiline: true, hidden: !source },
    ),
    row("internalNotes", "Ghi chú ERP", record.internalNotes, {
      multiline: 3,
    }),
  ];
}
