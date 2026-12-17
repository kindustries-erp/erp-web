import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseConfigOptions, GarageCaseDetail } from "../../../cases";
import {
  isDraftDebtRuleLocked,
  type GarageCaseConfigDraft,
} from "../garageCaseConfigDraft.helper";
import { GarageCaseCategoryField } from "../garage-case-category-field";
import { GarageCaseFlagField } from "../garage-case-flag-field";
import { GarageCaseAttributeInputs } from "./GarageCaseAttributeInputs";

export interface GarageCaseConfigFormProps {
  record: GarageCaseDetail;
  options: GarageCaseConfigOptions;
  /** Giá trị lúc bắt đầu sửa. */
  baseline: GarageCaseConfigDraft;
  draft: GarageCaseConfigDraft;
  onChange: (draft: GarageCaseConfigDraft) => void;
  disabled?: boolean;
  /** Mở sẵn dropdown phân loại khi vừa bật edit từ click ở chế độ xem. */
  defaultOpenCategory?: boolean;
}

/** Sửa phân loại, hai cờ loại trừ và thuộc tính tùy chỉnh của phiếu. */
export function GarageCaseConfigForm({
  record,
  options,
  baseline,
  draft,
  onChange,
  disabled,
  defaultOpenCategory,
}: GarageCaseConfigFormProps) {
  const { t } = useV2Translation();
  const patch = (change: Partial<GarageCaseConfigDraft>) =>
    onChange({ ...draft, ...change });
  const debtLocked = isDraftDebtRuleLocked(record, baseline, draft, options);

  return (
    <>
      <DrawerSection
        title={t(
          "v2.garageCaseSidePanel.attributes.defaultTitle",
          "Thuộc tính mặc định",
        )}
      >
        <GarageCaseCategoryField
          record={record}
          categories={options.categories}
          value={draft.categoryId}
          baselineId={baseline.categoryId}
          onChange={(categoryId) => patch({ categoryId })}
          disabled={disabled}
          defaultOpen={defaultOpenCategory}
        />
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
