import { ChevronDown } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseConfigOptions, GarageCaseDetail } from "../../../cases";
import { caseCategoryLabel } from "../../garage-cases-table/garageCaseClassification.helper";
import { GarageCaseCustomAttributeSection } from "./GarageCaseCustomAttributeSection";

export interface GarageCaseAttributesProps {
  record: GarageCaseDetail;
  options?: GarageCaseConfigOptions;
  loading?: boolean;
  failed?: boolean;
  /** Có quyền sửa: click vào phân loại ở chế độ xem tự bật edit và mở dropdown. */
  onClickClassification?: () => void;
}

/** Phân loại, hai cờ loại trừ và thuộc tính tùy chỉnh của phiếu, chỉ xem (có thể click phân loại để sửa nhanh). */
export function GarageCaseAttributes({
  record,
  options,
  loading,
  failed,
  onClickClassification,
}: GarageCaseAttributesProps) {
  const { t, locale } = useV2Translation();
  const category = caseCategoryLabel(record, options?.categories ?? [], locale);
  const categoryText =
    category ??
    t("v2.garageCases.classification.unclassified", "Chưa phân loại");
  const exclusions = [
    record.excludeFromReports &&
      t("v2.garageCases.exclusion.reports", "Không tính vào báo cáo"),
    record.excludeFromDebt &&
      t("v2.garageCases.exclusion.debt", "Không theo dõi công nợ"),
  ].filter((label): label is string => Boolean(label));

  return (
    <>
      <DrawerSection
        title={t(
          "v2.garageCaseSidePanel.attributes.defaultTitle",
          "Thuộc tính mặc định",
        )}
      >
        <V2DrawerRowList
          rows={[
            {
              key: "classification",
              label: t(
                "v2.garageCaseSidePanel.attributes.classification",
                "Phân loại",
              ),
              value: onClickClassification ? (
                <V2Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  aria-label={t(
                    "v2.garageCaseSidePanel.attributes.classification",
                    "Phân loại",
                  )}
                  className={cn(
                    "inline-flex h-6 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors hover:border-primary/60 hover:bg-primary/5 hover:text-primary",
                    category
                      ? "border border-border bg-muted/40 text-foreground"
                      : "border border-dashed border-border bg-transparent text-muted-fg",
                  )}
                  onClick={onClickClassification}
                >
                  <V2Text
                    as="span"
                    color="inherit"
                    className="text-xs font-medium leading-none"
                  >
                    {categoryText}
                  </V2Text>
                  <V2Icon
                    icon={ChevronDown}
                    size={12}
                    className="shrink-0 opacity-70"
                  />
                </V2Button>
              ) : (
                categoryText
              ),
              multiline: true,
            },
            {
              key: "exclusions",
              label: t(
                "v2.garageCases.columns.exclusionRules",
                "Quy tắc loại trừ",
              ),
              value: (
                <V2Stack gap="xs" className="items-end">
                  {exclusions.map((label) => (
                    <V2Badge key={label} variant="warning" size="xs">
                      {label}
                    </V2Badge>
                  ))}
                </V2Stack>
              ),
              multiline: true,
              hidden: !exclusions.length,
            },
          ]}
        />
      </DrawerSection>
      {loading ? (
        <V2Skeleton className="mb-3 h-16 w-full" />
      ) : failed && !options ? (
        <V2Text variant="caption" color="muted" className="mb-3">
          {t(
            "v2.garageCaseSidePanel.attributes.loadFailed",
            "Không tải được cấu hình thuộc tính",
          )}
        </V2Text>
      ) : (
        <GarageCaseCustomAttributeSection
          defs={options?.attributeDefs ?? []}
          values={record.customAttributes}
        />
      )}
    </>
  );
}
