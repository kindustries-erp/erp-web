import type * as React from "react";
import { V2FormField } from "@/v2/shared/components";
import type { V2ComboboxOption } from "@/v2/shared/components/molecules/v2-combobox";
import {
  isThanksCampaign,
  type CareCampaign,
} from "../../../domain/customerCare";
import type { CareSettingFormValue } from "../../../domain/customerCareRules";
import { careKey, type CareTranslate } from "../care-tables/careColumns.shared";
import { CareParamMapEditor } from "../care-param-map-editor/CareParamMapEditor";

export interface CareSettingsFormProps {
  t: CareTranslate;
  /** Chiến dịch cảm ơn có thêm số ngày gửi sau, chống gửi nhiều và báo đánh giá. */
  campaign: CareCampaign;
  form: CareSettingFormValue;
  disabled: boolean;
  recipientOptions: V2ComboboxOption[];
  onChange: (changes: Partial<CareSettingFormValue>) => void;
}

/** Các trường cài đặt một chiến dịch (bật/tắt, lịch gửi, template; chiến dịch cảm ơn thêm chống gửi nhiều, báo đánh giá). */
export function CareSettingsForm({
  t,
  campaign,
  form,
  disabled,
  recipientOptions,
  onChange,
}: CareSettingsFormProps) {
  const s = (key: string, fallback: string) =>
    t(careKey(`settings.${key}`), fallback);
  const num = (
    name: keyof CareSettingFormValue,
    label: string,
    min: number,
    max: number,
  ) => (
    <V2FormField
      type="number"
      label={label}
      min={min}
      max={max}
      decimals={0}
      disabled={disabled}
      value={form[name] as number | null}
      onChange={(v: number | null) => onChange({ [name]: v })}
    />
  );

  const thanks = isThanksCampaign(campaign);

  return (
    <div className="flex flex-col gap-4">
      <V2FormField
        type="switch"
        label={s("enabled", "Bật chiến dịch")}
        disabled={disabled}
        value={form.enabled}
        onChange={(v: boolean) => onChange({ enabled: v })}
      />
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {thanks && num("delayDays", s("delayDays", "Gửi sau (ngày)"), 1, 30)}
        {num("sendHourFrom", s("sendHourFrom", "Từ giờ"), 0, 23)}
        {num("sendHourTo", s("sendHourTo", "Đến giờ"), 1, 24)}
      </div>
      <V2FormField
        type="switch"
        label={s("skipSunday", "Không gửi Chủ nhật")}
        disabled={disabled}
        value={form.skipSunday}
        onChange={(v: boolean) => onChange({ skipSunday: v })}
      />
      <V2FormField
        label={s("templateId", "Mã template ZBS")}
        disabled={disabled}
        value={form.templateId}
        onChange={(v: string) => onChange({ templateId: v })}
      />
      <CareParamMapEditor
        value={form.params}
        disabled={disabled}
        onChange={(params) => onChange({ params })}
      />
      {thanks && <ThanksLimits {...{ num, s }} />}
      {thanks && (
        <V2FormField
          type="multi-select"
          label={s("notifyUsers", "Người nhận báo đánh giá")}
          helperText={s("notifyUsersHint", "Bỏ trống thì báo cho admin")}
          searchable
          disabled={disabled}
          options={recipientOptions}
          value={form.lowRatingNotifyUserIds}
          onChange={(v: string[]) => onChange({ lowRatingNotifyUserIds: v })}
        />
      )}
    </div>
  );
}

type NumField = (
  name: keyof CareSettingFormValue,
  label: string,
  min: number,
  max: number,
) => React.ReactNode;

/** Chống gửi nhiều và ngưỡng đánh giá thấp (chỉ chiến dịch cảm ơn). */
function ThanksLimits({
  num,
  s,
}: {
  num: NumField;
  s: (key: string, fallback: string) => string;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {num("dedupeDays", s("dedupeDays", "Không gửi lại trong (ngày)"), 0, 30)}
      {num("maxPerPhone30d", s("maxPerPhone30d", "Tối đa tin/30 ngày"), 1, 10)}
      {num(
        "lowRatingThreshold",
        s("lowRatingThreshold", "Đánh giá thấp khi ≤"),
        1,
        5,
      )}
    </div>
  );
}
