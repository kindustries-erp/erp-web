import type { QueryClient } from "@tanstack/react-query";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";

/** Dữ liệu phiếu vừa đổi: tải lại danh sách, drawer và dashboard. */
export const invalidateCaseData = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: casesKeys.all }),
    client.invalidateQueries({ queryKey: casesDashboardKeys.all }),
  ]);
