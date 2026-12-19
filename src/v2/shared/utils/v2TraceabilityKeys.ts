/**
 * Khóa cache của mọi sơ đồ chứng từ liên kết. Một cấn trừ hay liên kết hiện trên sơ đồ của cả hai đầu,
 * nên nơi ghi phải làm mới `all`, không chỉ sơ đồ đang mở.
 */
export const v2TraceabilityKeys = {
  all: ["v2-traceability-graph"] as const,
  graph: (rootId: string) => ["v2-traceability-graph", rootId] as const,
};
