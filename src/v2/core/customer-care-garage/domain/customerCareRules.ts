import { V2BadgeVariant } from "@/v2/shared/components/atoms/v2-badge";
import {
  CARE_PHASE1_CAMPAIGNS,
  CARE_TEMPLATE_SOURCES,
  isThanksCampaign,
  type CareCampaign,
  type CareFeedbackHandlingStatus,
  type CareMessageStatus,
  type CareSetting,
  type CareSettingPatch,
  type CareTemplateSource,
} from "./customerCare";

/** Một dòng ánh xạ tham số template → nguồn dữ liệu trên form. */
export interface CareParamRow {
  param: string;
  source: CareTemplateSource | "";
}

/** Giá trị form cài đặt chiến dịch. Số để `null` khi người dùng xóa ô. */
export interface CareSettingFormValue {
  enabled: boolean;
  delayDays: number | null;
  sendHourFrom: number | null;
  sendHourTo: number | null;
  skipSunday: boolean;
  templateId: string;
  params: CareParamRow[];
  dedupeDays: number | null;
  maxPerPhone30d: number | null;
  lowRatingThreshold: number | null;
  lowRatingNotifyUserIds: string[];
}

/** Lỗi form theo khóa locale `v2.customerCareGarage.settings.errors.*`. */
export type CareSettingFormError =
  | "delayDays"
  | "sendHours"
  | "dedupeDays"
  | "maxPerPhone30d"
  | "lowRatingThreshold"
  | "paramName"
  | "paramSource"
  | "paramDuplicate"
  | "enableTemplate"
  | "enableParams";

const PARAM_NAME = /^[A-Za-z0-9_]{1,50}$/;

export const isPhase1Campaign = (key: CareCampaign) =>
  CARE_PHASE1_CAMPAIGNS.includes(key);

export const toCareSettingForm = (s: CareSetting): CareSettingFormValue => ({
  enabled: s.enabled,
  delayDays: s.delayDays,
  sendHourFrom: s.sendHourFrom,
  sendHourTo: s.sendHourTo,
  skipSunday: s.skipSunday,
  templateId: s.templateId ?? "",
  params: Object.entries(s.templateParamMap ?? {}).map(([param, source]) => ({
    param,
    source: (CARE_TEMPLATE_SOURCES as readonly string[]).includes(source)
      ? (source as CareTemplateSource)
      : "",
  })),
  dedupeDays: s.dedupeDays,
  maxPerPhone30d: s.maxPerPhone30d,
  lowRatingThreshold: s.lowRatingThreshold,
  lowRatingNotifyUserIds: s.lowRatingNotifyUserIds ?? [],
});

const inRange = (v: number | null, min: number, max: number) =>
  v !== null && Number.isInteger(v) && v >= min && v <= max;

/**
 * Kiểm form trước khi gửi (API kiểm lại); trả lỗi đầu tiên hoặc null.
 * Số ngày gửi sau, giới hạn tần suất, ngưỡng đánh giá chỉ kiểm với chiến dịch cảm ơn.
 */
export function validateCareSettingForm(
  form: CareSettingFormValue,
  campaign: CareCampaign = "THANKS_AFTER_SERVICE",
): CareSettingFormError | null {
  const thanks = isThanksCampaign(campaign);
  if (thanks && !inRange(form.delayDays, 1, 30)) return "delayDays";
  if (
    !inRange(form.sendHourFrom, 0, 23) ||
    !inRange(form.sendHourTo, 1, 24) ||
    (form.sendHourFrom ?? 0) >= (form.sendHourTo ?? 0)
  ) {
    return "sendHours";
  }
  if (thanks) {
    if (!inRange(form.dedupeDays, 0, 30)) return "dedupeDays";
    if (!inRange(form.maxPerPhone30d, 1, 10)) return "maxPerPhone30d";
    if (!inRange(form.lowRatingThreshold, 1, 5)) return "lowRatingThreshold";
  }
  const names = new Set<string>();
  for (const row of form.params) {
    const name = row.param.trim();
    if (!PARAM_NAME.test(name)) return "paramName";
    if (!row.source) return "paramSource";
    if (names.has(name)) return "paramDuplicate";
    names.add(name);
  }
  if (form.enabled) {
    if (!form.templateId.trim()) return "enableTemplate";
    if (form.params.length === 0) return "enableParams";
  }
  return null;
}

/** Form → body PATCH (đã qua `validateCareSettingForm`); chiến dịch không phải cảm ơn thì bỏ các trường riêng. */
export const toCareSettingPatch = (
  form: CareSettingFormValue,
  campaign: CareCampaign = "THANKS_AFTER_SERVICE",
): CareSettingPatch => {
  const patch = toFullPatch(form);
  if (isThanksCampaign(campaign)) return patch;
  return Object.fromEntries(
    Object.entries(patch).filter(
      ([key]) => !THANKS_ONLY_FIELDS.includes(key as keyof CareSettingPatch),
    ),
  ) as CareSettingPatch;
};

/** Trường chỉ chiến dịch cảm ơn dùng. */
const THANKS_ONLY_FIELDS: readonly (keyof CareSettingPatch)[] = [
  "delayDays",
  "dedupeDays",
  "maxPerPhone30d",
  "lowRatingThreshold",
  "lowRatingNotifyUserIds",
];

const toFullPatch = (form: CareSettingFormValue): CareSettingPatch => ({
  enabled: form.enabled,
  delayDays: form.delayDays,
  sendHourFrom: form.sendHourFrom ?? undefined,
  sendHourTo: form.sendHourTo ?? undefined,
  skipSunday: form.skipSunday,
  templateId: form.templateId.trim() || undefined,
  templateParamMap: Object.fromEntries(
    form.params.map((r) => [r.param.trim(), r.source]),
  ),
  dedupeDays: form.dedupeDays ?? undefined,
  maxPerPhone30d: form.maxPerPhone30d ?? undefined,
  lowRatingThreshold: form.lowRatingThreshold ?? undefined,
  lowRatingNotifyUserIds: form.lowRatingNotifyUserIds,
});

/** Đang bật mà chuyển sang tắt: cần hỏi xác nhận (tin chờ gửi sẽ bị hủy). */
export const isDisabling = (
  saved: CareSetting | undefined,
  form: CareSettingFormValue,
) => Boolean(saved?.enabled) && !form.enabled;

const STATUS_VARIANT: Partial<Record<CareMessageStatus, V2BadgeVariant>> = {
  PENDING: V2BadgeVariant.SECONDARY,
  SENDING: V2BadgeVariant.SECONDARY,
  SENT: V2BadgeVariant.SUCCESS,
  DELIVERED: V2BadgeVariant.SUCCESS,
  FAILED: V2BadgeVariant.DESTRUCTIVE,
  UNKNOWN: V2BadgeVariant.WARNING,
};

export const careMessageStatusVariant = (status: CareMessageStatus) =>
  STATUS_VARIANT[status] ?? V2BadgeVariant.OUTLINE;

export const careHandlingVariant = (
  status: CareFeedbackHandlingStatus,
  overdue: boolean,
) => {
  if (status === "RESOLVED") return V2BadgeVariant.SUCCESS;
  if (overdue) return V2BadgeVariant.DESTRUCTIVE;
  return status === "NEW" ? V2BadgeVariant.WARNING : V2BadgeVariant.SECONDARY;
};

/** `YYYY-MM` của tháng hiện tại theo giờ máy người dùng. */
export const currentCareMonth = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

/** Lùi/tiến `delta` tháng từ `YYYY-MM`. */
export function shiftCareMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return currentCareMonth(d);
}
