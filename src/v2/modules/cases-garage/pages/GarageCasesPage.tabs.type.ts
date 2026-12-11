import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import type { Translate } from "./GarageCasesPage.chip";
import type { GarageCasesTabStats } from "./GarageCasesPage.stats";

export interface GarageCasesTabsInput {
  t: Translate;
  /** Tab Tiếp nhận xe do module khác dựng; ép kiểu dòng vì khung không trộn dòng giữa các tab. */
  receptionsTab?: V2ModuleTab<GarageCaseListItem>;
  casesTab: V2ModuleTab<GarageCaseListItem>;
  canReadWorkshop: boolean;
  /** Chi nhánh ERP đang chọn ở shell, truyền cho tab Tiến độ xưởng. */
  branchId?: string;
  /** Số liệu chip (KPI tháng và giai đoạn); thiếu thì chip không có số. */
  stats?: GarageCasesTabStats;
  canSync?: boolean;
  onOpenExport?: () => void;
  onOpenSync?: () => void;
  onOpenGuide?: () => void;
}
