import type { QueryClient } from "@tanstack/react-query";
import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import { caseProgressKeys } from "./caseProgressKeys";
import { caseWorkshopKeys } from "./caseWorkshopKeys";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";

/**
 * Dữ liệu phiếu vừa đổi: tải lại danh sách, drawer, dashboard, Kanban, bảng Tiến độ xưởng và sơ đồ chứng từ.
 * Trạng thái ở phiếu dịch vụ và Tiến độ xưởng là cùng một cột, đổi một bên thì cả hai bên phải tải lại.
 */
export const invalidateCaseData = (client: QueryClient) =>
  Promise.all([
    client.invalidateQueries({ queryKey: casesKeys.all }),
    client.invalidateQueries({ queryKey: casesDashboardKeys.all }),
    client.invalidateQueries({ queryKey: caseProgressKeys.all }),
    client.invalidateQueries({ queryKey: caseWorkshopKeys.all }),
    client.invalidateQueries({ queryKey: v2TraceabilityKeys.all }),
  ]);
