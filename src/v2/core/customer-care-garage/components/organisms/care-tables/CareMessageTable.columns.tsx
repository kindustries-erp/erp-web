import { V2TableText, type V2Column } from "@/v2/shared/components";
import {
  CARE_MESSAGE_CAMPAIGNS,
  CARE_MESSAGE_STATUSES,
  type CareMessageRow,
} from "../../../domain/customerCare";
import { careMessageStatusVariant } from "../../../domain/customerCareRules";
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

/** Lý do bỏ qua hoặc lỗi Zalo (mã + nội dung) của một tin. */
export const careMessageReason = (row: CareMessageRow) => {
  if (row.errorCode !== null || row.errorMessage) {
    return [
      row.errorCode !== null ? `[${row.errorCode}]` : "",
      row.errorMessage,
    ]
      .filter(Boolean)
      .join(" ");
  }
  return row.skipReason ?? "";
};

/** Cột nhật ký tin. Chỉ cột Chiến dịch và Trạng thái có lọc (khớp tham số API). */
export const buildCareMessageColumns = (
  t: CareTranslate,
  openCase?: (caseId: string) => void,
): V2Column<CareMessageRow>[] => [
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
    key: "caseCode",
    label: careLabel(t, "caseCode", "Số RO"),
    size: 140,
    mobileSlot: "subtitle",
    cell: (row) => careCaseCell(row.caseCode, row.caseId, openCase),
  },
  {
    key: "receptionNo",
    label: careLabel(t, "receptionNo", "Phiếu tiếp nhận"),
    size: 140,
    mobileSlot: "hidden",
    cell: (row) => (
      <V2TableText
        text={row.receptionNo || "—"}
        enableCopy={Boolean(row.receptionNo)}
      />
    ),
  },
  {
    key: "licensePlate",
    label: careLabel(t, "licensePlate", "Biển số"),
    size: 120,
    mobileSlot: "meta",
    cell: (row) => <V2TableText text={row.licensePlate || "—"} />,
  },
  {
    key: "campaign",
    ...careSelectFilter(
      t,
      careLabel(t, "campaign", "Chiến dịch"),
      "campaigns",
      CARE_MESSAGE_CAMPAIGNS,
    ),
    size: 170,
    mobileSlot: "hidden",
    cell: (row) => (
      <V2TableText
        text={t(careKey(`campaigns.${row.campaign}`), row.campaign)}
      />
    ),
  },
  {
    key: "status",
    ...careSelectFilter(
      t,
      careLabel(t, "status", "Trạng thái"),
      "messageStatus",
      CARE_MESSAGE_STATUSES,
    ),
    size: 190,
    mobileSlot: "meta",
    cell: (row) => (
      <CareBadge
        variant={careMessageStatusVariant(row.status)}
        text={t(careKey(`messageStatus.${row.status}`), row.status)}
      />
    ),
  },
  careDateColumn<CareMessageRow>(
    "scheduledAt",
    careLabel(t, "scheduledAt", "Hẹn gửi"),
    (row) => row.scheduledAt,
  ),
  careDateColumn<CareMessageRow>(
    "sentAt",
    careLabel(t, "sentAt", "Giờ gửi"),
    (row) => row.sentAt,
  ),
  careDateColumn<CareMessageRow>(
    "deliveredAt",
    careLabel(t, "deliveredAt", "Khách nhận"),
    (row) => row.deliveredAt,
  ),
  {
    key: "error",
    label: careLabel(t, "error", "Lý do / lỗi"),
    size: 260,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => <V2TableText text={careMessageReason(row) || "—"} tooltip />,
  },
];
