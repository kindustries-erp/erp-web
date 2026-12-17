import {
  DrawerSection,
  V2Badge,
  V2Button,
  V2Icon,
  V2Slider,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { Minus, Plus, Type } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2_FONT_SIZE_OPTIONS } from "@/v2/shared/theme";
import { cn } from "@/v2/shared/utils/cn";
import type { FontSizeSettingsSectionProps } from "../V2UserSettingsDrawer.type";

export function FontSizeSettingsSection({
  fontSize,
  onChangeFontSize,
}: FontSizeSettingsSectionProps) {
  const { t } = useV2Translation();
  const currentIndex = Math.max(
    0,
    V2_FONT_SIZE_OPTIONS.findIndex((opt) => opt.value === fontSize),
  );
  const activeOption =
    V2_FONT_SIZE_OPTIONS[currentIndex] ?? V2_FONT_SIZE_OPTIONS[2];
  const maxIndex = V2_FONT_SIZE_OPTIONS.length - 1;

  const sliderMarks = V2_FONT_SIZE_OPTIONS.map((opt, idx) => ({
    value: idx,
    label: `${opt.basePx}px`,
  }));

  const selectByIndex = (nextIndex: number) => {
    const clamped = Math.min(maxIndex, Math.max(0, nextIndex));
    const target = V2_FONT_SIZE_OPTIONS[clamped];
    if (target) {
      onChangeFontSize(target.value);
    }
  };

  const activeLabel = t(activeOption.labelKey, activeOption.defaultLabel);

  return (
    <DrawerSection
      title={t("v2.userSettings.fontSize.sectionTitle", "Cỡ chữ toàn ứng dụng")}
      data-testid="settings-font-size-section"
    >
      <V2Stack gap="sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <V2Text variant="body-sm" color="muted" className="min-w-0 flex-1">
            {t(
              "v2.userSettings.fontSize.description",
              "Điều chỉnh kích thước chữ hiển thị đồng bộ trên toàn bộ giao diện.",
            )}
          </V2Text>
          <V2Badge
            variant="secondary"
            data-testid="settings-font-size-badge"
            className="shrink-0 gap-1"
          >
            <V2Icon icon={Type} size={12} className="text-primary" />
            <V2Text as="span" variant="caption" className="font-medium">
              {activeLabel}
            </V2Text>
          </V2Badge>
        </div>

        <div
          data-testid="settings-font-size-slider-wrap"
          className="rounded-xl border border-border bg-muted/20 p-3 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <V2Button
              type="button"
              variant="outline"
              size="xs"
              disabled={currentIndex <= 0}
              onClick={() => selectByIndex(currentIndex - 1)}
              aria-label={t("v2.userSettings.fontSize.decrease", "Giảm cỡ chữ")}
              data-testid="settings-font-size-decrease"
              className="h-11 w-11 sm:h-8 sm:w-8 p-0 shrink-0"
            >
              <V2Icon icon={Minus} size={14} />
            </V2Button>

            <div className="min-w-0 flex-1">
              <V2Slider
                value={currentIndex}
                min={0}
                max={maxIndex}
                step={1}
                marks={sliderMarks}
                valueText={activeLabel}
                aria-label={t(
                  "v2.userSettings.fontSize.sectionTitle",
                  "Cỡ chữ toàn ứng dụng",
                )}
                data-testid="settings-font-size-slider"
                onValueChange={selectByIndex}
              />
            </div>

            <V2Button
              type="button"
              variant="outline"
              size="xs"
              disabled={currentIndex >= maxIndex}
              onClick={() => selectByIndex(currentIndex + 1)}
              aria-label={t("v2.userSettings.fontSize.increase", "Tăng cỡ chữ")}
              data-testid="settings-font-size-increase"
              className="h-11 w-11 sm:h-8 sm:w-8 p-0 shrink-0"
            >
              <V2Icon icon={Plus} size={14} />
            </V2Button>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1">
            {V2_FONT_SIZE_OPTIONS.map((opt, idx) => {
              const isSelected = idx === currentIndex;
              return (
                <V2Button
                  key={opt.value}
                  type="button"
                  size="xs"
                  variant={isSelected ? "default" : "ghost"}
                  onClick={() => onChangeFontSize(opt.value)}
                  data-testid={`settings-font-size-step-${opt.value}`}
                  aria-label={t(opt.labelKey, opt.defaultLabel)}
                  className={cn(
                    "min-h-[44px] sm:min-h-[28px] px-0.5 text-[11px] tabular-nums",
                    !isSelected && "text-muted-fg hover:text-foreground",
                  )}
                >
                  {opt.basePx}px
                </V2Button>
              );
            })}
          </div>

          <V2Text variant="helper" as="p" color="muted">
            {t(activeOption.descriptionKey, activeOption.defaultDescription)}
          </V2Text>
        </div>
      </V2Stack>
    </DrawerSection>
  );
}
