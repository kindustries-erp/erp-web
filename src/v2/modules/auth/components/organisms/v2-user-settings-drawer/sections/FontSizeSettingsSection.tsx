import {
  DrawerSection,
  V2Combobox,
  V2Icon,
  V2Stack,
  V2Text,
  type V2ComboboxOption,
} from "@/v2/shared/components";
import { Type } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2_FONT_SIZE_OPTIONS,
  isV2FontSizePreset,
  type V2FontSizePreset,
} from "@/v2/shared/theme";
import type { FontSizeSettingsSectionProps } from "../V2UserSettingsDrawer.type";

export function FontSizeSettingsSection({
  fontSize,
  onChangeFontSize,
}: FontSizeSettingsSectionProps) {
  const { t } = useV2Translation();

  const options: V2ComboboxOption[] = V2_FONT_SIZE_OPTIONS.map((opt) => ({
    value: opt.value,
    label: t(opt.labelKey, opt.defaultLabel),
    description: t(opt.descriptionKey, opt.defaultDescription),
    icon: <V2Icon icon={Type} size={14} className="text-primary shrink-0" />,
  }));

  return (
    <DrawerSection
      title={t("v2.userSettings.fontSize.sectionTitle", "Cỡ chữ toàn ứng dụng")}
      data-testid="settings-font-size-section"
    >
      <V2Stack gap="sm">
        <V2Text variant="body-sm" color="muted">
          {t(
            "v2.userSettings.fontSize.description",
            "Điều chỉnh kích thước chữ hiển thị đồng bộ trên toàn bộ giao diện.",
          )}
        </V2Text>

        <div data-testid="settings-font-size-combobox">
          <V2Combobox
            options={options}
            value={fontSize}
            searchable={false}
            clearable={false}
            aria-label={t(
              "v2.userSettings.fontSize.sectionTitle",
              "Cỡ chữ toàn ứng dụng",
            )}
            onValueChange={(next) => {
              if (isV2FontSizePreset(next)) {
                onChangeFontSize(next as V2FontSizePreset);
              }
            }}
          />
        </div>
      </V2Stack>
    </DrawerSection>
  );
}
