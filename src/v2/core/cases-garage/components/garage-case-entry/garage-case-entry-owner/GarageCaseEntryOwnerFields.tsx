import type * as React from "react";
import { V2DrawerFieldGrid, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  GarageCaseCategoryOption,
  GarageCaseDetail,
} from "../../../cases";
import type { GarageCaseConfigDraft } from "../../garage-case-config-form/garageCaseConfigDraft.helper";
import { GarageCaseCategoryField } from "../../garage-case-config-form/garage-case-category-field";
import type { GarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import {
  GarageCaseAdvisorInput,
  type GarageCaseAdvisorSelectProps,
} from "../garage-case-entry-header/GarageCaseAdvisorInput";
import "../garageCaseEntry.locale";
import "../../garage-case-side-panel/garageCaseSidePanel.locale";
import { GarageCaseClassificationValue } from "./GarageCaseClassificationValue";

export interface GarageCaseEntryOwnerFieldsProps {
  record: GarageCaseDetail;
  categories?: GarageCaseCategoryOption[];
  /** Cấu hình ERP đang sửa; bỏ trống là chỉ xem Phân loại. */
  config?: {
    baseline: GarageCaseConfigDraft;
    draft: GarageCaseConfigDraft;
    saving?: boolean;
    onChange: (draft: GarageCaseConfigDraft) => void;
  };
  /** Đầu phiếu đang sửa; bỏ trống là chỉ xem Cố vấn dịch vụ. */
  header?: {
    draft: GarageCaseHeaderDraft;
    onChange: (draft: GarageCaseHeaderDraft) => void;
  };
  advisorSelect?: React.ComponentType<GarageCaseAdvisorSelectProps>;
  /** Bấm Phân loại khi đang xem để bật sửa nhanh. */
  onEditClassification?: () => void;
  /** Mở sẵn danh sách phân loại (vừa bật sửa nhanh). */
  classificationOpen?: boolean;
}

/** Phân loại và Cố vấn dịch vụ, đặt ở đầu cột Thông tin báo giá. */
export function GarageCaseEntryOwnerFields({
  record,
  categories,
  config,
  header,
  advisorSelect,
  onEditClassification,
  classificationOpen,
}: GarageCaseEntryOwnerFieldsProps) {
  const { t } = useV2Translation();
  const advisorLabel = t(
    "v2.garageCaseEntry.fields.advisorName",
    "Cố vấn dịch vụ",
  );
  return (
    <div className="mb-2" data-testid="garage-case-entry-owner">
      <V2DrawerFieldGrid
        labelPosition="left"
        fields={[
          {
            key: "classification",
            label: t("v2.garageCaseConfigForm.classification", "Phân loại"),
            render: () =>
              config && categories ? (
                <GarageCaseCategoryField
                  record={record}
                  categories={categories}
                  value={config.draft.categoryId}
                  baselineId={config.baseline.categoryId}
                  disabled={config.saving}
                  defaultOpen={classificationOpen}
                  onChange={(categoryId) =>
                    config.onChange({ ...config.draft, categoryId })
                  }
                />
              ) : (
                <GarageCaseClassificationValue
                  record={record}
                  categories={categories}
                  onEdit={onEditClassification}
                />
              ),
          },
          {
            key: "advisorName",
            label: advisorLabel,
            render: () =>
              header ? (
                <GarageCaseAdvisorInput
                  label={advisorLabel}
                  draft={header.draft}
                  error={false}
                  disabled={false}
                  popoverAlign="end"
                  select={advisorSelect}
                  onChange={header.onChange}
                />
              ) : (
                <V2Text variant="body" className="min-h-8 content-center">
                  {record.advisorName || "—"}
                </V2Text>
              ),
          },
        ]}
      />
    </div>
  );
}
