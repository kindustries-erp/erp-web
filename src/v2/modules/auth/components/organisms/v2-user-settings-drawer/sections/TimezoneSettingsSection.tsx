import { useMemo } from "react";
import {
  V2Badge,
  V2Combobox,
  V2Icon,
  V2Stack,
  V2TabBar,
  V2TabBarVariant,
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
import type { TimezoneSettingsSectionProps } from "../V2UserSettingsDrawer.type";

export function TimezoneSettingsSection({
  timezone,
  onChangeTimezone,
}: TimezoneSettingsSectionProps) {
  const { t } = useV2Translation();
  const isSystem = !timezone || timezone === V2_SYSTEM_TIMEZONE;
  const systemTz = useMemo(() => getSystemTimezone(), []);
  const systemOffset = useMemo(() => formatUtcOffset(systemTz), [systemTz]);

  const timezoneOptions: V2ComboboxOption[] = useMemo(
    () =>
      getV2TimezoneOptions().map((opt) => ({
        value: opt.value,
        label: opt.label,
        icon: (
          <V2Icon icon={Globe} size={14} className="text-primary shrink-0" />
        ),
      })),
    [],
  );

  return (
    <V2Stack gap="sm" data-testid="settings-timezone-section">
      <div className="flex items-center gap-1.5">
        <V2Icon icon={Clock} size={13} className="text-muted-fg shrink-0" />
        <V2Text variant="label">
          {t("v2.userSettings.timezone.sectionTitle", "Múi giờ hiển thị")}
        </V2Text>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <V2TabBar
            variant={V2TabBarVariant.SUB}
            activeTabKey={isSystem ? "system" : "custom"}
            className="pb-0"
            onTabChange={(key) => {
              if (key === "system") {
                onChangeTimezone(V2_SYSTEM_TIMEZONE);
              } else if (isSystem) {
                onChangeTimezone(systemTz);
              }
            }}
            tabs={[
              {
                key: "system",
                label: t(
                  "v2.userSettings.timezone.systemMode",
                  "Theo hệ thống",
                ),
                icon: Clock,
                alwaysShowIcon: true,
              },
              {
                key: "custom",
                label: t("v2.userSettings.timezone.customMode", "Chọn múi giờ"),
                icon: Globe,
                alwaysShowIcon: true,
              },
            ]}
          />
        </div>
      </div>

      {isSystem ? (
        <div
          data-testid="timezone-system-info"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/20 p-3"
        >
          <V2Text variant="body-sm" color="muted">
            {t(
              "v2.userSettings.timezone.detectedLabel",
              "Múi giờ thiết bị đang dùng:",
            )}
          </V2Text>
          <V2Badge variant="secondary" className="font-mono">
            {systemTz} ({systemOffset})
          </V2Badge>
        </div>
      ) : (
        <div data-testid="settings-timezone-combobox">
          <V2Combobox
            options={timezoneOptions}
            value={timezone}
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
            aria-label={t(
              "v2.userSettings.timezone.selectLabel",
              "Chọn múi giờ",
            )}
            onValueChange={(next) => {
              if (typeof next === "string" && next) {
                onChangeTimezone(next);
              }
            }}
          />
        </div>
      )}
    </V2Stack>
  );
}
