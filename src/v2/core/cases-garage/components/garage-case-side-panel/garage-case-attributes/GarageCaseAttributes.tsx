import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseConfigOptions, GarageCaseDetail } from "../../../cases";
import { caseCategoryLabel } from "../../garage-cases-table/garageCaseClassification.helper";
import { GarageCaseCustomAttributeSection } from "./GarageCaseCustomAttributeSection";

export interface GarageCaseAttributesProps {
  record: GarageCaseDetail;
  options?: GarageCaseConfigOptions;
  loading?: boolean;
  failed?: boolean;
}

/** Phân loại, hai cờ loại trừ và thuộc tính tùy chỉnh của phiếu, chỉ xem. */
export function GarageCaseAttributes({
  record,
  options,
  loading,
  failed,
}: GarageCaseAttributesProps) {
  const { t, locale } = useV2Translation();
  const category = caseCategoryLabel(record, options?.categories ?? [], locale);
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
              value:
                category ??
                t(
                  "v2.garageCases.classification.unclassified",
                  "Chưa phân loại",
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
