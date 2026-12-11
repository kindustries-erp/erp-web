import { Star } from "lucide-react";
import { V2TableText, V2Text, type V2Column } from "@/v2/shared/components";
import {
  CARE_FEEDBACK_HANDLING_STATUSES,
  type CareFeedbackRow,
} from "../../../domain/customerCare";
import { careHandlingVariant } from "../../../domain/customerCareRules";
import {
  CareBadge,
  CareCustomerCell,
  careCaseCell,
  careDateColumn,
  careKey,
  careLabel,
  careSelectFilter,
  type CareTranslate,
} from "./careColumns.shared";

const RatingCell = ({ rating }: { rating: number }) => (
  <V2Text
    as="span"
    className={`inline-flex items-center gap-1 font-semibold ${rating <= 3 ? "text-destructive" : ""}`}
  >
    {rating}
    <Star className="h-3.5 w-3.5 fill-current" aria-hidden />
  </V2Text>
);

/** Cột đánh giá; cột Xử lý lọc theo trạng thái, đánh giá quá hạn 24h hiện badge đỏ. */
export const buildCareFeedbackColumns = (
  t: CareTranslate,
  openCase?: (caseId: string) => void,
): V2Column<CareFeedbackRow>[] => [
  {
    key: "rating",
    label: careLabel(t, "rating", "Đánh giá"),
    size: 100,
    mobileSlot: "subtitle",
    cell: (row) => <RatingCell rating={row.rating} />,
  },
  {
    key: "customer",
    label: careLabel(t, "customer", "Khách hàng"),
    size: 200,
    enableResizing: true,
    mobileSlot: "title",
    cell: (row) => (
      <CareCustomerCell name={row.customerName} phone={row.phone} />
    ),
  },
  {
    key: "comment",
    label: careLabel(t, "comment", "Lời bình"),
    size: 280,
    enableResizing: true,
    mobileSlot: "meta",
    cell: (row) => <V2TableText text={row.comment || "—"} tooltip />,
  },
  {
    key: "handlingStatus",
    ...careSelectFilter(
      t,
      careLabel(t, "handlingStatus", "Xử lý"),
      "handlingStatus",
      CARE_FEEDBACK_HANDLING_STATUSES,
    ),
    size: 150,
    mobileSlot: "meta",
    cell: (row) => (
      <CareBadge
        variant={careHandlingVariant(row.handlingStatus, row.overdue)}
        text={
          row.overdue
            ? t(careKey("overdue"), "Quá hạn 24h")
            : t(
                careKey(`handlingStatus.${row.handlingStatus}`),
                row.handlingStatus,
              )
        }
      />
    ),
  },
  {
    key: "caseCode",
    label: careLabel(t, "caseCode", "Số RO"),
    size: 140,
    mobileSlot: "hidden",
    cell: (row) => careCaseCell(row.caseCode, row.caseId, openCase),
  },
  {
    key: "licensePlate",
    label: careLabel(t, "licensePlate", "Biển số"),
    size: 120,
    mobileSlot: "hidden",
    cell: (row) => <V2TableText text={row.licensePlate || "—"} />,
  },
  careDateColumn<CareFeedbackRow>(
    "receivedAt",
    careLabel(t, "receivedAt", "Thời gian"),
    (row) => row.receivedAt,
  ),
  {
    key: "handlingNote",
    label: careLabel(t, "handlingNote", "Ghi chú xử lý"),
    size: 220,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => <V2TableText text={row.handlingNote || "—"} tooltip />,
  },
];
