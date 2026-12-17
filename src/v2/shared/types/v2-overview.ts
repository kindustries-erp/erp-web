/** Khung chuẩn của mọi `GET .../overview` (dashboard/tổng quan), khớp `V2OverviewResponse` của API. */
export interface V2OverviewResponse<TSections = Record<string, unknown>> {
  /** Các chỉ số KPI số đơn lẻ ở tầng tổng hợp (tiền, số lượng, tỷ lệ). */
  metrics: Record<string, number>;
  /** Các khối dữ liệu chi tiết theo domain (period, funnel, timeHorizons, ...). */
  sections: TSections;
  /** Ngữ cảnh truy vấn đi kèm (dateFrom, dateTo, groupBy, branchId), tùy chọn. */
  meta?: Record<string, unknown>;
}
