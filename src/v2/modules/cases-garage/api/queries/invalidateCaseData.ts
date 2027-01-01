import type { QueryClient } from "@tanstack/react-query";
import { v2TraceabilityKeys } from "@/v2/shared/utils/v2TraceabilityKeys";
import { announceCaseDataChanged } from "./garageCaseChannel";
import { caseProgressKeys } from "./caseProgressKeys";
import { caseWorkshopKeys } from "./caseWorkshopKeys";
import { casesDashboardKeys } from "./casesDashboardKeys";
import { casesKeys } from "./casesKeys";

/** Khóa gốc của kho garage: phiếu dịch vụ đổi trạng thái hoặc dòng thì phiếu xuất và tồn đổi theo */
const GARAGE_STOCK_KEY = ["v2-garage-stock"] as const;

/**
 * Dữ liệu phiếu vừa đổi: tải lại danh sách, drawer, dashboard, Kanban, bảng Tiến độ xưởng và sơ đồ chứng từ.
 * Trạng thái ở phiếu dịch vụ và Tiến độ xưởng là cùng một cột, đổi một bên thì cả hai bên phải tải lại.
 * Báo luôn cho trang đối soát đang mở ở tab khác; `announce = false` khi chính tab này vừa nhận tin từ tab khác.
 */
export const invalidateCaseData = (client: QueryClient, announce = true) => {
  if (announce) announceCaseDataChanged();
  return Promise.all([
    client.invalidateQueries({ queryKey: casesKeys.all }),
    client.invalidateQueries({ queryKey: casesDashboardKeys.all }),
    client.invalidateQueries({ queryKey: caseProgressKeys.all }),
    client.invalidateQueries({ queryKey: caseWorkshopKeys.all }),
    client.invalidateQueries({ queryKey: v2TraceabilityKeys.all }),
    client.invalidateQueries({ queryKey: GARAGE_STOCK_KEY }),
  ]);
};
