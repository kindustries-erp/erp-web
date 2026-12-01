import {
  DrawerSection,
  V2Badge,
  V2Button,
  V2Icon,
  V2Loading,
  V2LoadingSize,
  V2Stack,
  V2Text,
  type V2LoadingVariantType,
} from "@/v2/shared/components";
import { LayoutDashboard } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

interface SettingsLivePreviewPanelProps {
  loadingVariant: V2LoadingVariantType;
  topProgressBarEnabled: boolean;
}

export function SettingsLivePreviewPanel({
  loadingVariant,
  topProgressBarEnabled,
}: SettingsLivePreviewPanelProps) {
  const { t } = useV2Translation();

  return (
    <DrawerSection
      title={t("v2.userSettings.preview.sectionTitle", "Xem trước trực tiếp")}
      data-testid="settings-live-preview-section"
    >
      <V2Stack gap="md">
        <div className="rounded-xl border border-border bg-muted/20 p-4 space-y-2">
          <V2Text variant="section-title" color="muted">
            {t("v2.userSettings.fontSize.previewTitle", "Xem trước hiển thị")}
          </V2Text>
          <V2Text variant="h4">
            {t(
              "v2.userSettings.fontSize.previewHeading",
              "Tiêu đề mẫu phiếu dịch vụ",
            )}
          </V2Text>
          <V2Text variant="body">
            {t(
              "v2.userSettings.fontSize.previewBody",
              "Văn bản nội dung chuẩn giúp kiểm tra độ rõ nét khi đọc dữ liệu.",
            )}
          </V2Text>
          <V2Text variant="caption" color="muted">
            {t(
              "v2.userSettings.fontSize.previewCaption",
              "Chú thích phụ • 1.250.000 đ",
            )}
          </V2Text>

          <div className="pt-2 mt-2 border-t border-border space-y-1">
            <V2Text
              as="p"
              variant="caption"
              color="muted"
              className="text-caption uppercase tracking-wider font-semibold"
            >
              {t(
                "v2.userSettings.preview.sidebarSampleTitle",
                "Menu điều hướng mẫu",
              )}
            </V2Text>
            <div className="flex items-center gap-2 rounded-md bg-muted/40 px-2.5 py-1.5">
              <V2Icon
                icon={LayoutDashboard}
                size={15}
                className="text-foreground shrink-0"
              />
              <V2Text as="span" className="text-sm font-medium text-foreground">
                {t(
                  "v2.userSettings.preview.sidebarSampleItem",
                  "Tiến độ xưởng",
                )}
              </V2Text>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <V2Button type="button" size="xs" variant="default">
                {t("v2.userSettings.themeColors.previewPrimary", "Nút Primary")}
              </V2Button>
              <V2Button type="button" size="xs" variant="secondary">
                {t(
                  "v2.userSettings.themeColors.previewSecondary",
                  "Nút Secondary",
                )}
              </V2Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-muted/20 py-6 px-4">
          <V2Loading
            variant={loadingVariant}
            size={V2LoadingSize.LG}
            text={t(
              "v2.userSettings.loadingState.previewLabel",
              "Đang tải dữ liệu mẫu...",
            )}
          />
          <V2Badge variant={topProgressBarEnabled ? "default" : "secondary"}>
            {topProgressBarEnabled
              ? t(
                  "v2.userSettings.loadingState.topProgressEnabledBadge",
                  "Thanh tiến trình đang bật",
                )
              : t(
                  "v2.userSettings.loadingState.topProgressDisabledBadge",
                  "Thanh tiến trình đang tắt",
                )}
          </V2Badge>
        </div>
      </V2Stack>
    </DrawerSection>
  );
}
