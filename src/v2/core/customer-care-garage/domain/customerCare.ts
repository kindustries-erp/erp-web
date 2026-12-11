/** Kiểu dữ liệu chăm sóc khách garage qua Zalo; khớp response của `api/v2/customer-care-garage`. */

export const CARE_CAMPAIGNS = [
  "THANKS_AFTER_SERVICE",
  "RECEPTION_RECEIVED",
  "BIRTHDAY",
] as const;
export type CareCampaign = (typeof CARE_CAMPAIGNS)[number];
/** Chiến dịch đã làm xong (GĐ1); chiến dịch khác chưa cho bật. */
export const CARE_PHASE1_CAMPAIGNS: readonly CareCampaign[] = [
  "THANKS_AFTER_SERVICE",
  "RECEPTION_RECEIVED",
];
/**
 * Chiến dịch tin cảm ơn sau dịch vụ: có "gửi sau N ngày", giới hạn tin/30 ngày và báo đánh giá.
 * Tin xác nhận nhận xe là tin giao dịch, không dùng các trường này.
 */
export const isThanksCampaign = (key: CareCampaign) =>
  key === "THANKS_AFTER_SERVICE";
export const CARE_MESSAGE_CAMPAIGNS = [...CARE_CAMPAIGNS, "TEST"] as const;

export const CARE_MESSAGE_STATUSES = [
  "PENDING",
  "SENDING",
  "SENT",
  "DELIVERED",
  "FAILED",
  "UNKNOWN",
  "SKIPPED_NO_CUSTOMER",
  "SKIPPED_INVALID_PHONE",
  "SKIPPED_OPT_OUT",
  "SKIPPED_DEDUPE",
  "SKIPPED_FREQUENCY",
  "SKIPPED_EXPIRED",
  "SKIPPED_DEV",
  "CANCELLED_STALE",
  "CANCELLED_DISABLED",
] as const;
export type CareMessageStatus = (typeof CARE_MESSAGE_STATUSES)[number];

export const CARE_FEEDBACK_HANDLING_STATUSES = [
  "NEW",
  "CONTACTED",
  "RESOLVED",
] as const;
export type CareFeedbackHandlingStatus =
  (typeof CARE_FEEDBACK_HANDLING_STATUSES)[number];

export const CARE_OPT_OUT_SOURCES = [
  "ZALO_WITHDRAW",
  "ZALO_BLOCK",
  "STAFF",
] as const;
export type CareOptOutSource = (typeof CARE_OPT_OUT_SOURCES)[number];

/** Nguồn dữ liệu điền vào tham số template ZBS (khớp `CARE_TEMPLATE_SOURCES` phía API). */
export const CARE_TEMPLATE_SOURCES = [
  "customerName",
  "licensePlate",
  "caseCode",
  "deliveredDate",
  "vehicleName",
  "receptionNo",
  "receivedAt",
  "advisorName",
  "branchName",
] as const;
export type CareTemplateSource = (typeof CARE_TEMPLATE_SOURCES)[number];

export interface CareSetting {
  id: string;
  key: CareCampaign;
  enabled: boolean;
  delayDays: number | null;
  daysBefore: number | null;
  sendHourFrom: number;
  sendHourTo: number;
  skipSunday: boolean;
  templateId: string | null;
  templateParamMap: Record<string, string>;
  activeFrom: string | null;
  dedupeDays: number;
  maxPerPhone30d: number;
  lowRatingThreshold: number;
  lowRatingNotifyUserIds: string[];
  updatedAt: string;
}

export type CareSettingPatch = Partial<
  Pick<
    CareSetting,
    | "enabled"
    | "delayDays"
    | "sendHourFrom"
    | "sendHourTo"
    | "skipSunday"
    | "templateId"
    | "templateParamMap"
    | "dedupeDays"
    | "maxPerPhone30d"
    | "lowRatingThreshold"
    | "lowRatingNotifyUserIds"
  >
>;

export interface CareMessageRow {
  id: string;
  campaign: string;
  status: CareMessageStatus;
  skipReason: string | null;
  phone: string | null;
  caseId: string | null;
  caseCode: string | null;
  /** Phiếu tiếp nhận của tin xác nhận nhận xe. */
  receptionId: string | null;
  receptionNo: string | null;
  licensePlate: string | null;
  customerId: string | null;
  customerName: string | null;
  anchorAt: string | null;
  scheduledAt: string;
  sentAt: string | null;
  deliveredAt: string | null;
  attempts: number;
  errorCode: number | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface CareFeedbackRow {
  id: string;
  messageId: string;
  rating: number;
  comment: string | null;
  receivedAt: string;
  handlingStatus: CareFeedbackHandlingStatus;
  handledAt: string | null;
  handlingNote: string | null;
  phone: string | null;
  caseId: string | null;
  caseCode: string | null;
  licensePlate: string | null;
  customerName: string | null;
  overdue: boolean;
}

export interface CareOptOutRow {
  id: string;
  phone: string | null;
  hasZaloUser: boolean;
  customerId: string | null;
  source: CareOptOutSource;
  reason: string | null;
  createdAt: string;
  revokedAt: string | null;
}

export type ZaloConnectionStatus = "OK" | "TOKEN_INVALID" | "NOT_CONFIGURED";

export interface ZaloConnectionInfo {
  status: ZaloConnectionStatus;
  sendMode: "development" | "production";
  expiresAt: string | null;
  lastRefreshAt: string | null;
  lastError: string | null;
  invalidSince: string | null;
}

export interface CareNotifyRecipient {
  id: string;
  email: string;
  fullName: string | null;
}

export interface CareMonthlyReport {
  month: string;
  messages: {
    campaign: string;
    byStatus: Record<string, number>;
    total: number;
    estimatedCost: number;
  }[];
  feedbacks: {
    total: number;
    averageRating: number | null;
    low: number;
    open: number;
    overdue: number;
  };
  optOuts: Record<string, number>;
}

/** Kết quả "Gửi ngay" một tin đang chờ (trạng thái sau khi lưu). */
export interface CareSendNowResult {
  id: string;
  status: CareMessageStatus;
  errorCode: number | null;
  errorMessage: string | null;
  skipReason: string | null;
}

export interface CareTestSendResult {
  messageId: string;
  status: CareMessageStatus;
  errorCode: number | null;
  errorMessage: string | null;
}
