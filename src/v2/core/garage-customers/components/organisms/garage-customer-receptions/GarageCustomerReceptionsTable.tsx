import * as React from "react";
import {
  ReceptionStatusBadge,
  type ReceptionListItem,
} from "@/v2/core/vehicle-receptions";
import {
  V2StandardTable,
  V2TableDateCell,
  V2TableText,
  V2Text,
  createInitialQuery,
  type V2Column,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  TableColumnAlign,
  type V2TableQuery,
} from "@/v2/shared/types/v2-table";
import { useGarageCustomerReceptionsQuery } from "../../../api/queries/useGarageCustomerDocumentsQueries";
import type { GarageCustomerKeys } from "../../../api/garageCustomerKeys";

export const GARAGE_CUSTOMER_RECEPTIONS_TABLE_ID =
  "v2-garage-customer-receptions";

export interface GarageCustomerReceptionsTableProps {
  customerId: string;
  keys: GarageCustomerKeys;
}

const k = (key: string) => `v2.garageCustomersPage.history.${key}`;

/** Phiếu tiếp nhận của khách (phân trang server, chỉ xem). */
export function GarageCustomerReceptionsTable({
  customerId,
  keys,
}: GarageCustomerReceptionsTableProps) {
  const { t } = useV2Translation();
  const [query, setQuery] = React.useState<V2TableQuery>(() =>
    createInitialQuery(),
  );
  const result = useGarageCustomerReceptionsQuery({ keys, customerId, query });

  const columns = React.useMemo<V2Column<ReceptionListItem>[]>(() => {
    const date = (key: "receivedAt" | "createdAt", fallback: string) => ({
      key,
      label: t(k(key), fallback),
      size: 150,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden" as const,
      cell: (row: ReceptionListItem) => <V2TableDateCell date={row[key]} />,
    });
    return [
      {
        key: "receptionNo",
        label: t(k("receptionNo"), "Số phiếu"),
        size: 150,
        mobileSlot: "title",
        cell: (row) => <V2TableText text={row.receptionNo} enableCopy />,
      },
      {
        key: "licensePlate",
        label: t(k("licensePlate"), "Biển số"),
        size: 130,
        mobileSlot: "subtitle",
        cell: (row) => <V2TableText text={row.licensePlate} />,
      },
      {
        key: "status",
        label: t(k("status"), "Trạng thái"),
        size: 130,
        align: TableColumnAlign.CENTER,
        mobileSlot: "badge",
        cell: (row) => <ReceptionStatusBadge status={row.status} />,
      },
      date("receivedAt", "Ngày nhận xe"),
      date("createdAt", "Ngày tạo"),
    ];
  }, [t]);

  if (result.error && !result.data) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t(k("loadError"), "Không thể tải lịch sử phiếu")}
      </V2Text>
    );
  }

  return (
    <V2StandardTable<ReceptionListItem>
      tableId={GARAGE_CUSTOMER_RECEPTIONS_TABLE_ID}
      mode="server"
      columns={columns}
      items={result.data?.items ?? []}
      total={result.data?.total ?? 0}
      loading={result.isFetching}
      getRowKey={(row) => row.id}
      onQueryChange={setQuery}
      emptyLabel={t(k("emptyReceptions"), "Khách chưa có phiếu tiếp nhận")}
      toolbar={{ enableFullscreen: false }}
      containerClassName="min-h-[220px]"
    />
  );
}
