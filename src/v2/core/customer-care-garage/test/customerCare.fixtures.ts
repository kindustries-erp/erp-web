import type {
  CareFeedbackRow,
  CareMessageRow,
  CareMonthlyReport,
  CareNotifyRecipient,
  CareOptOutRow,
  CareSetting,
  ZaloConnectionInfo,
} from "../domain/customerCare";

/** Dữ liệu mẫu của họ customer-care-garage cho stories và test (không gọi API thật). */
export const careSettingThanks: CareSetting = {
  id: "s1",
  key: "THANKS_AFTER_SERVICE",
  enabled: true,
  delayDays: 3,
  daysBefore: null,
  sendHourFrom: 8,
  sendHourTo: 21,
  skipSunday: true,
  templateId: "678505",
  templateParamMap: { customer_name: "customerName", plate: "licensePlate" },
  activeFrom: null,
  dedupeDays: 7,
  maxPerPhone30d: 2,
  lowRatingThreshold: 3,
  lowRatingNotifyUserIds: [],
  updatedAt: "2026-12-05T00:00:00Z",
};

export const careSettingReception: CareSetting = {
  ...careSettingThanks,
  id: "s2",
  key: "RECEPTION_RECEIVED",
  enabled: false,
  delayDays: null,
  templateId: "678600",
  templateParamMap: { reception_no: "receptionNo" },
};

export const careSettings: CareSetting[] = [
  careSettingThanks,
  careSettingReception,
];

export const careConnectionOk: ZaloConnectionInfo = {
  status: "OK",
  sendMode: "production",
  expiresAt: "2026-12-08T09:00:00Z",
  lastRefreshAt: "2026-12-07T09:00:00Z",
  lastError: null,
  invalidSince: null,
};

export const careConnectionInvalid: ZaloConnectionInfo = {
  ...careConnectionOk,
  status: "TOKEN_INVALID",
  lastError: "Refresh token đã hết hạn, cần cấp quyền lại cho OA",
  invalidSince: "2026-12-07T02:00:00Z",
};

export const careRecipients: CareNotifyRecipient[] = [
  { id: "u1", email: "advisor@example.com", fullName: "Cố vấn A" },
  { id: "u2", email: "manager@example.com", fullName: null },
];

export const careMonthlyReport = (month: string): CareMonthlyReport => ({
  month,
  messages: [
    {
      campaign: "THANKS_AFTER_SERVICE",
      byStatus: { SENT: 40, DELIVERED: 32, FAILED: 2, SKIPPED_OPT_OUT: 3 },
      total: 77,
      estimatedCost: 22_000,
    },
    {
      campaign: "RECEPTION_RECEIVED",
      byStatus: { SENT: 18, PENDING: 2 },
      total: 20,
      estimatedCost: 5_400,
    },
  ],
  feedbacks: { total: 25, averageRating: 4.6, low: 2, open: 1, overdue: 0 },
  optOuts: { ZALO_WITHDRAW: 1, ZALO_BLOCK: 0, STAFF: 2 },
});

export const careFeedbackRow: CareFeedbackRow = {
  id: "f1",
  messageId: "m1",
  rating: 2,
  comment: "Chờ lâu hơn hẹn",
  receivedAt: "2026-12-06T10:00:00Z",
  handlingStatus: "NEW",
  handledAt: null,
  handlingNote: null,
  phone: "84912345678",
  caseId: "c1",
  caseCode: "RO-20261205-001",
  licensePlate: "81A-49011",
  customerName: "Nguyễn Văn A",
  overdue: false,
};

export const careMessageRow: CareMessageRow = {
  id: "m2",
  campaign: "THANKS_AFTER_SERVICE",
  status: "PENDING",
  skipReason: null,
  phone: "84912345678",
  caseId: "c1",
  caseCode: "RO-20261205-001",
  receptionId: null,
  receptionNo: null,
  licensePlate: "81A-49011",
  customerId: "k1",
  customerName: "Nguyễn Văn A",
  anchorAt: "2026-12-05T08:00:00Z",
  scheduledAt: "2026-12-08T01:00:00Z",
  sentAt: null,
  deliveredAt: null,
  attempts: 0,
  errorCode: null,
  errorMessage: null,
  createdAt: "2026-12-05T08:00:00Z",
};

export const careOptOutRow = (
  source: CareOptOutRow["source"],
): CareOptOutRow => ({
  id: `o-${source}`,
  phone: "84912345678",
  hasZaloUser: source !== "STAFF",
  customerId: "k1",
  source,
  reason: source === "STAFF" ? "Khách yêu cầu qua điện thoại" : null,
  createdAt: "2026-12-01T03:00:00Z",
  revokedAt: null,
});
