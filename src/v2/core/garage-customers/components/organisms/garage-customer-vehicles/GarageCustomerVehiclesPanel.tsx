import * as React from "react";
import {
  V2StandardTable,
  V2TableDateCell,
  V2TableText,
  V2Text,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { GarageCustomerVehicle } from "../../../domain/garageCustomer";

export const GARAGE_CUSTOMER_VEHICLES_TABLE_ID = "v2-garage-customer-vehicles";

export interface GarageCustomerVehiclesPanelProps {
  vehicles: GarageCustomerVehicle[];
  loading: boolean;
  failed: boolean;
}

const k = (key: string) => `v2.garageCustomersPage.vehicles.${key}`;

/** Tab Xe của drawer khách: bảng client gom biển số, hãng/dòng xe, số lần tiếp nhận và phiếu dịch vụ. */
export function GarageCustomerVehiclesPanel({
  vehicles,
  loading,
  failed,
}: GarageCustomerVehiclesPanelProps) {
  const { t } = useV2Translation();
  const columns = React.useMemo<V2Column<GarageCustomerVehicle>[]>(
    () => [
      {
        key: "licensePlate",
        ...headerFilter(t(k("licensePlate"), "Biển số")),
        size: 140,
        mobileSlot: "title",
        cell: (row) => <V2TableText text={row.licensePlate} enableCopy />,
      },
      {
        key: "vehicle",
        label: t(k("vehicle"), "Hãng / dòng xe"),
        size: 220,
        mobileSlot: "subtitle",
        cell: (row) => (
          <V2TableText
            text={
              [row.vehicleBrandName, row.vehicleModelName]
                .filter(Boolean)
                .join(" / ") || "—"
            }
          />
        ),
      },
      {
        key: "receptionCount",
        ...headerFilter.qty(t(k("receptionCount"), "Lần tiếp nhận")),
        size: 120,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => <V2Text as="span">{row.receptionCount}</V2Text>,
      },
      {
        key: "caseCount",
        ...headerFilter.qty(t(k("caseCount"), "Phiếu dịch vụ")),
        size: 120,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "meta",
        cell: (row) => <V2Text as="span">{row.caseCount}</V2Text>,
      },
      {
        key: "lastVisitAt",
        ...headerFilter.date(t(k("lastVisitAt"), "Lần gần nhất")),
        size: 150,
        align: TableColumnAlign.RIGHT,
        mobileSlot: "hidden",
        cell: (row) => <V2TableDateCell date={row.lastVisitAt} />,
      },
    ],
    [t],
  );

  if (failed) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t(k("loadError"), "Không thể tải danh sách xe")}
      </V2Text>
    );
  }

  return (
    <V2StandardTable<GarageCustomerVehicle>
      tableId={GARAGE_CUSTOMER_VEHICLES_TABLE_ID}
      mode="client"
      columns={columns}
      items={vehicles}
      loading={loading}
      getRowKey={(row) => row.licensePlate}
      emptyLabel={t(k("empty"), "Khách chưa có xe nào")}
      toolbar={{ enableFullscreen: false }}
      containerClassName="min-h-[280px]"
    />
  );
}
