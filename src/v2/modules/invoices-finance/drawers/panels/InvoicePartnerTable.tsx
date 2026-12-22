import * as React from "react";
import { DrawerSection, V2AlertBanner } from "@/v2/shared/components";
import {
  V2StandardTable,
  type V2Column,
} from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2FetchOptions, V2TableQuery } from "@/v2/shared/types/v2-table";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";

const K = "v2.invoices.partnerLines";

export interface InvoicePartnerTableProps<T extends { id: string }> {
  tableId: string;
  /** Dữ liệu và cột từ `useInvoicePartnerLines` / `useInvoicePartnerItems` */
  table: {
    columns: V2Column<T>[];
    items: T[];
    total: number;
    loading: boolean;
    error: unknown;
    refetch: () => void;
    fetchOptions: V2FetchOptions;
  };
  query: V2TableQuery;
  onQueryChange: (query: V2TableQuery) => void;
  searchPlaceholder: string;
  emptyLabel: string;
  /** Nút chuyển chế độ và xuất Excel */
  actions: React.ReactNode;
  notes?: React.ReactNode;
}

/** Khung chung của hai chế độ bảng kê HHDV; lọc, sắp xếp và tổng tính ở server. */
export function InvoicePartnerTable<T extends { id: string }>({
  tableId,
  table,
  query,
  onQueryChange,
  searchPlaceholder,
  emptyLabel,
  actions,
  notes,
}: InvoicePartnerTableProps<T>) {
  const { t } = useV2Translation();
  // Bảng tự giữ query sau khi mở; chỉ cần giá trị lúc mở để quay lại chế độ cũ còn bộ lọc.
  const [initialQuery] = React.useState(query);
  return (
    <DrawerSection
      title={t(`${K}.title`, "Bảng kê HHDV")}
      count={table.total}
      fitViewportHeight
      bodyClassName="flex flex-col gap-2 overflow-hidden"
    >
      {actions}
      {Boolean(table.error) && (
        <V2AlertBanner>
          {extractV2ApiError(
            table.error,
            t(`${K}.loadFailed`, "Không tải được bảng kê hàng hóa, dịch vụ"),
          )}
        </V2AlertBanner>
      )}
      {notes}
      <V2StandardTable<T>
        tableId={tableId}
        mode="server"
        columns={table.columns}
        items={table.items}
        total={table.total}
        loading={table.loading}
        getRowKey={(row) => row.id}
        initialQuery={initialQuery}
        onQueryChange={onQueryChange}
        fetchOptions={table.fetchOptions}
        emptyLabel={emptyLabel}
        toolbar={{
          search: { placeholder: searchPlaceholder },
          onRefresh: table.refetch,
        }}
      />
    </DrawerSection>
  );
}
InvoicePartnerTable.displayName = "InvoicePartnerTable";
