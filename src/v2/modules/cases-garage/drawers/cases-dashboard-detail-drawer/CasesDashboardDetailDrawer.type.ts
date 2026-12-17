import type { V2PaginationMeta } from "@/v2/shared/types/v2-pagination";
import type {
  CasesDashboardClass,
  CasesDashboardStage,
  CasesDashboardVehicleItem,
} from "../../domain/casesDashboard.type";
import type { DashboardDrilldownFilter } from "../../hooks/useCasesDashboardGarage";

export interface CasesDashboardDetailDrawerProps {
  open: boolean;
  modal?: boolean;
  drilldown: DashboardDrilldownFilter | null;
  items: CasesDashboardVehicleItem[];
  pagination?: V2PaginationMeta;
  loading: boolean;
  onClose: () => void;
  onFilterChange: (patch: {
    stage?: CasesDashboardStage;
    classification?: CasesDashboardClass;
  }) => void;
  onPageChange: (page: number) => void;
  onCaseOpen?: (caseId: string) => void;
}
