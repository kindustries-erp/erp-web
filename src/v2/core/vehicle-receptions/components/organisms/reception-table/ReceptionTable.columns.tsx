import {
  V2TableDateCell,
  V2TableText,
  V2Text,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import { headerFilter } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2HeaderFilterBuilder";
import {
  ReceptionStatus,
  VehicleBodyType,
  type ReceptionListItem,
} from "../../../domain/types/vehicleReception.types";
import { ReceptionStatusBadge } from "../../molecules/reception-status-badge";

type Translate = (key: string, fallback?: string) => string;

export interface ReceptionColumnOptions {
  openDetail: (row: ReceptionListItem) => void;
}

const k = (key: string) => `v2.vehicleReceptions.${key}`;

/** Cột bảng phiếu tiếp nhận; khóa cột trùng whitelist lọc/sắp của API. */
export const buildReceptionColumns = (
  t: Translate,
  { openDetail }: ReceptionColumnOptions,
): V2Column<ReceptionListItem>[] => {
  const opt = (prefix: string, values: string[]) =>
    values.map((v) => ({ value: v, label: t(k(`${prefix}.${v}`), v) }));
  const date = (key: "receivedAt" | "deliveredAt" | "createdAt") => ({
    key,
    ...headerFilter.date(t(k(`fields.${key}`))),
    size: 140,
    mobileSlot: "hidden" as const,
    cell: (row: ReceptionListItem) => <V2TableDateCell date={row[key]} />,
  });

  return [
    {
      key: "receptionNo",
      ...headerFilter(t(k("fields.receptionNo"))),
      size: 150,
      mobileSlot: "subtitle",
      cell: (row) => (
        <V2TableText
          text={row.receptionNo}
          onTextClick={() => openDetail(row)}
        />
      ),
    },
    {
      key: "status",
      ...headerFilter.select(
        t(k("fields.status")),
        opt("status", Object.values(ReceptionStatus)),
      ),
      size: 120,
      mobileSlot: "badge",
      cell: (row) => <ReceptionStatusBadge status={row.status} />,
    },
    {
      key: "licensePlate",
      ...headerFilter(t(k("fields.licensePlate"))),
      size: 120,
      mobileSlot: "title",
      cell: (row) => (
        <V2Text as="span" className="font-medium">
          {row.licensePlate}
        </V2Text>
      ),
    },
    {
      key: "customerName",
      ...headerFilter(t(k("fields.customerName"))),
      size: 200,
      cell: (row) => <V2TableText text={row.customerName} />,
    },
    {
      key: "customerPhone",
      ...headerFilter(t(k("fields.customerPhone")), { showBlankOption: true }),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => <V2TableText text={formatV2Phone(row.customerPhone)} />,
    },
    {
      key: "vehicleBrandName",
      ...headerFilter(t(k("fields.vehicleBrandName")), {
        showBlankOption: true,
      }),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => <V2TableText text={row.vehicleBrandName ?? ""} />,
    },
    {
      key: "vehicleModelName",
      ...headerFilter(t(k("fields.vehicleModelName")), {
        showBlankOption: true,
      }),
      size: 120,
      mobileSlot: "hidden",
      cell: (row) => <V2TableText text={row.vehicleModelName ?? ""} />,
    },
    {
      key: "bodyType",
      ...headerFilter.select(
        t(k("fields.bodyType")),
        opt("bodyType", Object.values(VehicleBodyType)),
      ),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span">{t(k(`bodyType.${row.bodyType}`))}</V2Text>
      ),
    },
    {
      key: "caseCode",
      label: t(k("fields.caseCode")),
      size: 140,
      mobileSlot: "hidden",
      cell: (row) => <V2TableText text={row.caseCode ?? "—"} />,
    },
    {
      key: "odometerKm",
      ...headerFilter.qty(t(k("fields.odometerKm"))),
      size: 110,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span">
          {row.odometerKm?.toLocaleString("vi-VN") ?? ""}
        </V2Text>
      ),
    },
    date("receivedAt"),
    date("deliveredAt"),
    date("createdAt"),
  ];
};
