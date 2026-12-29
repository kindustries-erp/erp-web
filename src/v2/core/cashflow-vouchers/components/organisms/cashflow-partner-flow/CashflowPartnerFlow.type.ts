import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import type {
  CashflowPartnerFlowPage,
  CashflowPartnerFlowQuery,
  CashflowPartnerFlowRow,
} from "../../../domain/types/cashflowPartnerFlow.types";

export interface CashflowPartnerFlowProps {
  data?: CashflowPartnerFlowPage;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  period: string;
  range: V2PeriodRange;
  onPeriodChange: (period: string) => void;
  query: CashflowPartnerFlowQuery;
  /** Đổi tìm kiếm, lọc, sắp xếp thì nơi gọi đưa về trang 1 */
  onQueryChange: (patch: Partial<CashflowPartnerFlowQuery>) => void;
  onOpenPartner: (row: CashflowPartnerFlowRow) => void;
}
