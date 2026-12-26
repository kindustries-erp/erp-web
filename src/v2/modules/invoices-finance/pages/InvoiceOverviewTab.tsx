import * as React from "react";
import {
  InvoiceShapeDashboard,
  type InvoiceDirection,
  type InvoiceOverviewPartner,
} from "@/v2/core/invoices";
import { useV2PeriodBar } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import { useInvoiceDashboardQuery } from "../api/queries/useInvoiceDashboardQuery";

export interface InvoiceOverviewTabProps {
  /** Mở danh sách của một chiều hóa đơn với bộ lọc sẵn */
  onOpenList: (
    direction: InvoiceDirection,
    query: Partial<V2TableQuery>,
  ) => void;
}

/** Có MST thì lọc cột MST; không có thì tìm theo tên (tên có thể nằm ở cột người mua cá nhân). */
const partnerQuery = ({
  taxCode,
  name,
}: InvoiceOverviewPartner): Partial<V2TableQuery> =>
  taxCode
    ? { columnFilters: { taxCode: [taxCode] } }
    : { search: name ?? undefined };

/** Tab Tổng quan: giữ kỳ trên URL, tải số liệu và nối biểu đồ với danh sách. */
export const InvoiceOverviewTab: React.FC<InvoiceOverviewTabProps> = ({
  onOpenList,
}) => {
  const { period, setPeriod, range } = useV2PeriodBar();
  const { data, isLoading, isError, refetch } = useInvoiceDashboardQuery(range);

  return (
    <InvoiceShapeDashboard
      data={data}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
      period={period}
      range={range}
      onPeriodChange={setPeriod}
      onOpenMonth={(direction, month) =>
        onOpenList(direction, {
          dateRanges: { invoiceDate: v2MonthRange(month) },
        })
      }
      onOpenPartner={(direction, partner) =>
        onOpenList(direction, {
          ...partnerQuery(partner),
          dateRanges: { invoiceDate: { from: range.from, to: range.to } },
        })
      }
    />
  );
};
