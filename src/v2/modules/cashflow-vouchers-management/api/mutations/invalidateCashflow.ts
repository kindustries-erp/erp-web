import type { QueryClient } from "@tanstack/react-query";
import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import { cashflowManagementKeys } from "../queries/cashflowManagementKeys";

/** Sau mỗi lệnh ghi lên dòng tiền: làm mới dữ liệu của module và mọi sơ đồ chứng từ liên kết. */
export function invalidateCashflow(client: QueryClient): void {
  for (const queryKey of [cashflowManagementKeys.all, v2TraceabilityKeys.all]) {
    void client.invalidateQueries({ queryKey });
  }
}
