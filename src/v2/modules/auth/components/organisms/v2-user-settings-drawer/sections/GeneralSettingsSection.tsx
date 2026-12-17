import { useMemo } from "react";
import { getActiveSystemLanguages } from "@/core/config/languages";
import {
  DrawerSection,
  V2Combobox,
  V2Icon,
  V2Text,
  type V2ComboboxOption,
} from "@/v2/shared/components";
import { Clock, Globe } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2_SYSTEM_TIMEZONE,
  formatUtcOffset,
  getSystemTimezone,
  getV2TimezoneOptions,
} from "@/v2/shared/utils/v2TimezoneHelper";
import type { GeneralSettingsSectionProps } from "../V2UserSettingsDrawer.type";

/** Section chọn Ngôn ngữ và Múi giờ trong Cài đặt chung. */
export function GeneralSettingsSection({
  locale,
  onChangeLocale,
  timezone,
  onChangeTimezone,
}: GeneralSettingsSectionProps) {
  const { t } = useV2Translation();
  const systemTz = useMemo(() => getSystemTimezone(), []);
  const systemOffset = useMemo(() => formatUtcOffset(systemTz), [systemTz]);

  const languageOptions: V2ComboboxOption[] = getActiveSystemLanguages().map(
    (lang) => ({
      value: lang.code,
      label: lang.nativeName,
      icon: (
        <V2Text as="span" variant="body-sm" className="leading-none">
          {lang.flag}
        </V2Text>
      ),
    }),
  );

  const systemModeLabel = t(
    "v2.userSettings.timezone.systemMode",
    "Theo hệ thống",
  );
  const timezoneOptions: V2ComboboxOption[] = useMemo(
    () => [
      {
        value: V2_SYSTEM_TIMEZONE,
        label: `${systemModeLabel} (${systemTz}, ${systemOffset})`,
        icon: (
          <V2Icon icon={Clock} size={14} className="text-primary shrink-0" />
        ),
      },
      ...getV2TimezoneOptions().map((opt) => ({
        value: opt.value,
        label: opt.label,
        icon: (
          <V2Icon icon={Globe} size={14} className="text-muted-fg shrink-0" />
        ),
      })),
    ],
    [systemModeLabel, systemTz, systemOffset],
  );

  const languageLabel = t(
    "v2.userSettings.language.sectionTitle",
    "Ngôn ngữ hiển thị",
  );
  const timezoneLabel = t(
    "v2.userSettings.timezone.sectionTitle",
    "Múi giờ hiển thị",
  );

  return (
    <DrawerSection
      title={t("v2.userSettings.general.sectionTitle", "Ngôn ngữ & Múi giờ")}
      data-testid="settings-general-section"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5" data-testid="settings-language-combobox">
          <div className="flex items-center gap-1.5">
            <V2Icon icon={Globe} size={13} className="text-muted-fg shrink-0" />
            <V2Text variant="label">{languageLabel}</V2Text>
          </div>
          <V2Combobox
            options={languageOptions}
            value={locale}
            searchable={false}
            clearable={false}
            aria-label={languageLabel}
            onValueChange={(next) => {
              if (next === "vi" || next === "en") {
                onChangeLocale(next);
              }
            }}
          />
        </div>

        <div className="space-y-1.5" data-testid="settings-timezone-combobox">
          <div className="flex items-center gap-1.5">
            <V2Icon icon={Clock} size={13} className="text-muted-fg shrink-0" />
            <V2Text variant="label">{timezoneLabel}</V2Text>
          </div>
          <V2Combobox
            options={timezoneOptions}
            value={timezone || V2_SYSTEM_TIMEZONE}
            searchable={true}
            clearable={false}
            placeholder={t(
              "v2.userSettings.timezone.selectLabel",
              "Chọn múi giờ",
            )}
            searchPlaceholder={t(
              "v2.userSettings.timezone.searchPlaceholder",
              "Tìm múi giờ (vd: Asia/Ho_Chi_Minh)...",
            )}
            aria-label={timezoneLabel}
            onValueChange={(next) => {
              if (typeof next === "string" && next) {
                onChangeTimezone(next);
              }
            }}
          />
        </div>
      </div>
    </DrawerSection>
  );
}
