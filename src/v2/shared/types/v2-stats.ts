/** Khung chung của mọi `GET .../stats` (số liệu tab chip), khớp `V2StatsResponseDto` của API. */
export interface V2StatsResponse {
  /** Số bản ghi; null khi trang không đếm bản ghi. */
  total: number | null;
  /** Phân nhóm theo khóa: số lượng hoặc số tiền. */
  groups: Record<string, Record<string, number>>;
  metrics: Record<string, number>;
}
