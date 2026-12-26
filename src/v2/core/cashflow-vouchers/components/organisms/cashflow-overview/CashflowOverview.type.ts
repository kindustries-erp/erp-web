import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import type {
  CashflowMoneySource,
  CashflowOverviewAccount,
  CashflowOverviewData,
} from "../../../domain/types/cashflowOverview.types";
import type { CashflowDirection } from "../../../domain/value-objects/cashflowAttributes";

export interface CashflowOverviewHandlers {
  /** Bấm một tháng `yyyy-MM` trên biểu đồ */
  onOpenMonth: (month: string) => void;
  /** Bấm một mục đích; `null` là chưa phân loại */
  onOpenPurpose: (direction: CashflowDirection, purpose: string | null) => void;
  onOpenUnclassified: (source: CashflowMoneySource) => void;
  onOpenAccount: (account: CashflowOverviewAccount) => void;
  onOpenVoucher: (id: string) => void;
  /** Sang tab Theo đối tượng, giữ nguyên kỳ */
  onOpenPartners: () => void;
}

export interface CashflowOverviewProps extends CashflowOverviewHandlers {
  data?: CashflowOverviewData;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** Kỳ đang xem và khoảng ngày tương ứng */
  period: string;
  range: V2PeriodRange;
  onPeriodChange: (period: string) => void;
  /** Nguồn tiền người dùng được xem */
  sources: CashflowMoneySource[];
}
