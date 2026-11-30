import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseConfigOptions, GarageCaseDetail } from "../../../cases";
import { isCaseClassificationLocked } from "../../garage-cases-table/garageCaseClassification.helper";
import {
  isDraftDebtRuleLocked,
  type GarageCaseConfigDraft,
} from "../garageCaseConfigDraft.helper";
import { GarageCaseFlagField } from "../garage-case-flag-field";
import { GarageCaseAttributeInputs } from "./GarageCaseAttributeInputs";
import { buildGarageCategoryChoices } from "./GarageCaseConfigForm.helper";

export interface GarageCaseConfigFormProps {
  record: GarageCaseDetail;
  options: GarageCaseConfigOptions;
  /** Giá trị lúc bắt đầu sửa. */
  baseline: GarageCaseConfigDraft;
  draft: GarageCaseConfigDraft;
  onChange: (draft: GarageCaseConfigDraft) => void;
  disabled?: boolean;
}

/** Sửa phân loại, hai cờ loại trừ và thuộc tính tùy chỉnh của phiếu. */
export function GarageCaseConfigForm({
  record,
  options,
  baseline,
  draft,
  onChange,
  disabled,
}: GarageCaseConfigFormProps) {
  const { t, locale } = useV2Translation();
  const patch = (change: Partial<GarageCaseConfigDraft>) =>
    onChange({ ...draft, ...change });
  const classificationLocked = isCaseClassificationLocked(record);
  const debtLocked = isDraftDebtRuleLocked(record, baseline, draft, options);
  const label = t(
    "v2.garageCaseConfigForm.classification",
    "Phân loại phiếu (ERP)",
  );

  return (
    <>
      <DrawerSection
        title={t(
          "v2.garageCaseSidePanel.attributes.defaultTitle",
          "Thuộc tính mặc định",
        )}
      >
        <DrawerField label={label}>
          <V2Combobox
            aria-label={label}
            value={draft.categoryId}
            options={buildGarageCategoryChoices(
              record,
              options.categories,
              baseline.categoryId,
              locale,
            )}
            onValueChange={(categoryId) => patch({ categoryId })}
            placeholder={t(
              "v2.garageCaseConfigForm.classificationPlaceholder",
              "Chọn phân loại",
            )}
            clearable
            disabled={disabled || classificationLocked}
          />
          {classificationLocked && (
            <V2Text variant="caption" color="muted">
              {t(
                "v2.garageCases.classification.ojLocked",
                "Xe tài khoản OJ luôn là phân loại OJ",
              )}
            </V2Text>
          )}
        </DrawerField>
        <GarageCaseFlagField
          label={t(
            "v2.garageCases.exclusion.reports",
            "Không tính vào báo cáo",
          )}
          hint={t(
            "v2.garageCaseConfigForm.reportsHint",
            "Loại phiếu này khỏi báo cáo lãi lỗ, checkpoint và doanh thu garage",
          )}
          checked={draft.excludeFromReports}
          disabled={disabled}
          onChange={(excludeFromReports) => patch({ excludeFromReports })}
        />
        <GarageCaseFlagField
          label={t("v2.garageCases.exclusion.debt", "Không theo dõi công nợ")}
          hint={
            debtLocked
              ? t(
                  "v2.garageCaseConfigForm.debtLocked",
                  "Xe ngoài (OJ) theo hóa đơn đầu ra, hệ thống tính lại khi lưu",
                )
              : t(
                  "v2.garageCaseConfigForm.debtHint",
                  "Loại phiếu này khỏi sổ theo dõi công nợ khách hàng garage",
                )
          }
          // Đang khóa thì hiện giá trị đang lưu, không hiện giá trị gõ dở.
          checked={
            debtLocked ? baseline.excludeFromDebt : draft.excludeFromDebt
          }
          disabled={disabled || debtLocked}
          onChange={(excludeFromDebt) => patch({ excludeFromDebt })}
        />
      </DrawerSection>
      <GarageCaseAttributeInputs
        defs={options.attributeDefs}
        values={draft.attributes}
        disabled={disabled}
        onChange={(attributes) => patch({ attributes })}
      />
    </>
  );
}
