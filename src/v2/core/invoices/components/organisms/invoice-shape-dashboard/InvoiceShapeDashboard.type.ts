import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import type {
  InvoiceDirection,
  InvoiceOverviewDto,
  InvoiceOverviewPartner,
} from "../../../domain/invoice.types";

export interface InvoiceShapeDashboardProps {
  data?: InvoiceOverviewDto;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** Kỳ đang xem (`yyyy-MM`, `yyyy-Qn`, `yyyy`) và khoảng ngày tương ứng */
  period: string;
  range: V2PeriodRange;
  onPeriodChange: (period: string) => void;
  /** Bấm một cột: mở danh sách của chiều đó, lọc theo tháng `yyyy-MM` */
  onOpenMonth: (direction: InvoiceDirection, month: string) => void;
  /** Bấm một đối tác: mở danh sách của chiều đó, lọc theo đối tác trong kỳ */
  onOpenPartner: (
    direction: InvoiceDirection,
    partner: InvoiceOverviewPartner,
  ) => void;
}
