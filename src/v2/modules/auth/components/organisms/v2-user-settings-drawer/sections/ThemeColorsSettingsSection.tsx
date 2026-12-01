import { useState } from "react";
import {
  DrawerSection,
  V2Button,
  V2Icon,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import {
  Moon,
  RotateCcw,
  Sun,
} from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2_THEME_COLOR_PRESETS,
  isDocumentDarkMode,
  type V2ThemeColorMode,
  type V2ThemeColorSlot,
} from "@/v2/shared/theme";
import type { ThemeColorsSettingsSectionProps } from "../V2UserSettingsDrawer.type";

const COLOR_SLOTS: readonly {
  slot: V2ThemeColorSlot;
  labelKey: string;
  defaultLabel: string;
  fallbackLight: string;
  fallbackDark: string;
}[] = [
  {
    slot: "primary",
    labelKey: "v2.userSettings.themeColors.primaryLabel",
    defaultLabel: "Màu chủ đạo (Primary)",
    fallbackLight: "#0f172a",
    fallbackDark: "#14b8a6",
  },
  {
    slot: "secondary",
    labelKey: "v2.userSettings.themeColors.secondaryLabel",
    defaultLabel: "Màu phụ (Secondary)",
    fallbackLight: "#f1f5f9",
    fallbackDark: "#252b34",
  },
];

export function ThemeColorsSettingsSection({
  themeColors,
  onChangeThemeColor,
  onResetThemeColors,
}: ThemeColorsSettingsSectionProps) {
  const { t } = useV2Translation();
  const [activeMode, setActiveMode] = useState<V2ThemeColorMode>(() =>
    isDocumentDarkMode() ? "dark" : "light",
  );
  const currentPair = themeColors[activeMode] ?? {};

  return (
    <DrawerSection
      title={t(
        "v2.userSettings.themeColors.sectionTitle",
        "Màu sắc giao diện (Light / Dark)",
      )}
      data-testid="settings-theme-colors-section"
    >
      <V2Stack gap="sm">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted p-0.5">
            <V2Button
              type="button"
              size="xs"
              variant={activeMode === "light" ? "default" : "ghost"}
              onClick={() => setActiveMode("light")}
              data-testid="theme-colors-mode-light"
            >
              <V2Icon icon={Sun} size={12} className="mr-1" />
              {t("v2.userSettings.themeColors.lightMode", "Chế độ Sáng")}
            </V2Button>
            <V2Button
              type="button"
              size="xs"
              variant={activeMode === "dark" ? "default" : "ghost"}
              onClick={() => setActiveMode("dark")}
              data-testid="theme-colors-mode-dark"
            >
              <V2Icon icon={Moon} size={12} className="mr-1" />
              {t("v2.userSettings.themeColors.darkMode", "Chế độ Tối")}
            </V2Button>
          </div>

          <V2Button
            type="button"
            size="xs"
            variant="ghost"
            onClick={onResetThemeColors}
            data-testid="theme-colors-reset-btn"
          >
            <V2Icon icon={RotateCcw} size={12} className="mr-1" />
            {t("v2.userSettings.themeColors.resetMode", "Mặc định theme")}
          </V2Button>
        </div>

        {COLOR_SLOTS.map((item) => {
          const currentValue = currentPair[item.slot];
          const pickerValue =
            currentValue ??
            (activeMode === "dark" ? item.fallbackDark : item.fallbackLight);

          return (
            <div
              key={item.slot}
              className="rounded-lg border border-border bg-surface p-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <V2Text variant="body-sm" className="font-medium">
                  {t(item.labelKey, item.defaultLabel)}
                </V2Text>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    aria-label={`${t(item.labelKey, item.defaultLabel)} (${activeMode})`}
                    data-testid={`theme-color-picker-${activeMode}-${item.slot}`}
                    value={pickerValue}
                    onChange={(e) =>
                      onChangeThemeColor(activeMode, item.slot, e.target.value)
                    }
                    className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent p-0"
                  />
                  <V2Text variant="caption" color="muted" className="font-mono">
                    {currentValue ??
                      t("v2.userSettings.themeColors.themeDefault", "Mặc định")}
                  </V2Text>
                  {currentValue && (
                    <V2Button
                      type="button"
                      size="xs"
                      variant="ghost"
                      onClick={() =>
                        onChangeThemeColor(activeMode, item.slot, undefined)
                      }
                    >
                      {t("v2.userSettings.themeColors.clear", "Xóa")}
                    </V2Button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {V2_THEME_COLOR_PRESETS.map((preset) => {
                  const isActive = currentValue === preset.hex;
                  return (
                    <V2Button
                      key={preset.id}
                      type="button"
                      size="xs"
                      variant="outline"
                      title={t(preset.labelKey, preset.defaultLabel)}
                      aria-label={`${t(item.labelKey, item.defaultLabel)}: ${t(preset.labelKey, preset.defaultLabel)}`}
                      onClick={() =>
                        onChangeThemeColor(activeMode, item.slot, preset.hex)
                      }
                      className={`h-6 w-6 p-0 rounded-full ${
                        isActive ? "ring-2 ring-primary ring-offset-1" : ""
                      }`}
                      style={{ backgroundColor: preset.hex }}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </V2Stack>
    </DrawerSection>
  );
}
