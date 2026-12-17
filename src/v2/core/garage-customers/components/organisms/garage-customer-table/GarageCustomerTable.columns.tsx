import {
  V2Badge,
  V2TableDateCell,
  V2TableText,
  V2Text,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import {
  GARAGE_CUSTOMER_TYPES,
  isCompanyCustomer,
  type GarageCustomerRecord,
} from "../../../domain/garageCustomer";

type Translate = (key: string, fallback?: string) => string;

const label = (t: Translate, key: string, fallback: string) =>
  t(`v2.garageCustomersPage.columns.${key}`, fallback);

const optional = (text: string | null) => text || "—";

const typeLabel = (t: Translate, type: string) =>
  t(`v2.garageCustomersPage.customerTypes.${type}`, type);

/** Cột bảng khách garage; khóa cột trùng whitelist lọc/sắp xếp của API. STT do bảng tự render. */
export const buildGarageCustomerColumns = (
  t: Translate,
  openDetail: (id: string) => void,
): V2Column<GarageCustomerRecord>[] => [
  {
    key: "code",
    ...headerFilter(label(t, "code", "Mã khách")),
    size: 150,
    enableResizing: true,
    mobileSlot: "subtitle",
    summary: {
      variant: "count",
      accessor: () => 1,
      metricTitle: t("v2.garageCustomersPage.summary.count", "Số khách"),
    },
    cell: (row) => (
      <V2TableText
        text={row.code}
        enableCopy
        onTextClick={() => openDetail(row.id)}
        onDetailClick={() => openDetail(row.id)}
      />
    ),
  },
  {
    key: "name",
    ...headerFilter(label(t, "name", "Tên khách hàng")),
    size: 220,
    enableResizing: true,
    mobileSlot: "title",
    cell: (row) => (
      <V2Text as="span" className="block truncate font-semibold">
        {row.name}
      </V2Text>
    ),
  },
  {
    key: "customerType",
    ...headerFilter.select(
      label(t, "customerType", "Loại khách"),
      GARAGE_CUSTOMER_TYPES.map((value) => ({
        value,
        label: typeLabel(t, value),
      })),
    ),
    size: 120,
    mobileSlot: "meta",
    cell: (row) => (
      <V2Badge
        size="xs"
        variant={isCompanyCustomer(row.customerType) ? "warning" : "secondary"}
      >
        {typeLabel(t, row.customerType)}
      </V2Badge>
    ),
  },
  {
    key: "phone",
    ...headerFilter(label(t, "phone", "Số điện thoại")),
    size: 150,
    enableResizing: true,
    mobileSlot: "meta",
    cell: (row) => <V2TableText text={formatV2Phone(row.phone)} enableCopy />,
  },
  {
    key: "email",
    ...headerFilter(label(t, "email", "Email"), { showBlankOption: true }),
    size: 200,
    enableResizing: true,
    mobileSlot: "meta",
    cell: (row) => <V2TableText text={optional(row.email)} />,
  },
  {
    key: "address",
    ...headerFilter(label(t, "address", "Địa chỉ"), { showBlankOption: true }),
    size: 260,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => <V2TableText text={optional(row.address)} tooltip />,
  },
  {
    key: "birthDate",
    ...headerFilter.date(label(t, "birthDate", "Ngày sinh")),
    size: 130,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => <V2TableDateCell date={row.birthDate} />,
  },
  {
    key: "identityNumber",
    ...headerFilter(label(t, "identityNumber", "CCCD"), {
      showBlankOption: true,
    }),
    size: 150,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => (
      <V2TableText
        text={optional(row.identityNumber)}
        enableCopy={Boolean(row.identityNumber)}
      />
    ),
  },
  {
    key: "taxCode",
    ...headerFilter(label(t, "taxCode", "Mã số thuế"), {
      showBlankOption: true,
    }),
    size: 140,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => (
      <V2TableText
        text={optional(row.taxCode)}
        enableCopy={Boolean(row.taxCode)}
      />
    ),
  },
  {
    key: "createdAt",
    ...headerFilter.date(label(t, "createdAt", "Ngày tạo")),
    size: 140,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => <V2TableDateCell date={row.createdAt} />,
  },
];
