import {
  DrawerSection,
  V2Button,
  V2Combobox,
  V2Divider,
  V2Loading,
  V2LoadingSize,
  V2LoadingVariant,
  V2Stack,
  V2Switch,
  V2Text,
  V2_LOADING_VARIANT_LABELS,
  type V2ComboboxOption,
  type V2LoadingVariantType,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { LoadingStateSettingsSectionProps } from "../V2UserSettingsDrawer.type";

const LOADING_VARIANTS = Object.values(V2LoadingVariant);

export function LoadingStateSettingsSection({
  loadingVariant,
  topProgressBarEnabled,
  previewingTopProgress,
  onChangeLoadingVariant,
  onToggleTopProgressBar,
  onTriggerTopProgressPreview,
}: LoadingStateSettingsSectionProps) {
  const { t } = useV2Translation();

  const variantOptions: V2ComboboxOption[] = LOADING_VARIANTS.map(
    (variant) => ({
      value: variant,
      label: t(
        `v2.loadingVariants.${variant}`,
        V2_LOADING_VARIANT_LABELS[variant],
      ),
      icon: (
        <V2Loading
          variant={variant as V2LoadingVariantType}
          size={V2LoadingSize.SM}
        />
      ),
    }),
  );

  return (
    <DrawerSection
      title={t(
        "v2.userSettings.loadingState.sectionTitle",
        "Trạng thái tải toàn ứng dụng",
      )}
      data-testid="settings-loading-state-section"
    >
      <V2Stack gap="sm">
        <div className="space-y-0.5">
          <V2Text variant="label">
            {t(
              "v2.userSettings.loadingState.variantLabel",
              "Hiệu ứng tải trang & ngăn kéo",
            )}
          </V2Text>
          <V2Text variant="helper" as="p">
            {t(
              "v2.userSettings.loadingState.variantHint",
              "Áp dụng cho màn hình chờ chuyển trang và trạng thái tải dữ liệu trong drawer.",
            )}
          </V2Text>
        </div>

        <div data-testid="settings-loading-variant-combobox">
          <V2Combobox
            options={variantOptions}
            value={loadingVariant}
            searchable={false}
            clearable={false}
            aria-label={t(
              "v2.userSettings.loadingState.variantLabel",
              "Hiệu ứng tải trang & ngăn kéo",
            )}
            onValueChange={(next) => {
              if (next && LOADING_VARIANTS.includes(next as V2LoadingVariant)) {
                onChangeLoadingVariant(next as V2LoadingVariantType);
              }
            }}
          />
        </div>

        <V2Divider orientation="horizontal" className="my-1" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-muted/20 p-3">
          <div className="space-y-0.5 min-w-0 flex-1">
            <V2Text variant="body-sm" weight="medium">
              {t(
                "v2.userSettings.loadingState.topProgressTitle",
                "Thanh tiến trình trên đỉnh",
              )}
            </V2Text>
            <V2Text variant="helper" as="p">
              {t(
                "v2.userSettings.loadingState.topProgressDesc",
                "Hiển thị dải tiến trình mảnh ở cạnh trên cùng khi hệ thống đang xử lý tác vụ nền.",
              )}
            </V2Text>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <V2Button
              type="button"
              variant="outline"
              size="xs"
              disabled={!topProgressBarEnabled || previewingTopProgress}
              onClick={onTriggerTopProgressPreview}
              data-testid="settings-preview-top-progress-btn"
            >
              {t(
                "v2.userSettings.loadingState.testTopProgress",
                "Chạy thử 2 giây",
              )}
            </V2Button>
            <V2Switch
              checked={topProgressBarEnabled}
              onCheckedChange={onToggleTopProgressBar}
              data-testid="settings-top-progress-switch"
              aria-label={t(
                "v2.userSettings.loadingState.topProgressTitle",
                "Thanh tiến trình trên đỉnh",
              )}
            />
          </div>
        </div>
      </V2Stack>
    </DrawerSection>
  );
}
