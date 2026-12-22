import {
  GarageCaseAttributes,
  GarageCaseConfigForm,
  GarageCaseNotesField,
  type GarageCaseConfigDraft,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
import { ProcurementBranchPicker } from "@/v2/core/procurement";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { useCaseConfigOptionsQuery } from "../../api/queries/useCaseConfigOptionsQuery";
import type { GarageCaseConfigFormState } from "../../hooks/useGarageCaseConfigEdit";

export interface GarageCaseCreateSidePanelConfig {
  caseCode: string;
  onCaseCodeChange: (caseCode: string) => void;
  branch: { id: string; name: string };
  onBranchChange: (branch: { id: string; name: string }) => void;
  configDraft: GarageCaseConfigDraft;
  onConfigChange: (draft: GarageCaseConfigDraft) => void;
  saving?: boolean;
}

export type SidePanelConfigForm = Pick<
  GarageCaseConfigFormState,
  "baseline" | "draft" | "onChange" | "saving"
>;

export function ConnectedCaseAttributes({
  record,
  form,
  onClickClassification,
  defaultOpenCategory,
}: {
  record: GarageCaseDetail;
  form?: SidePanelConfigForm;
  onClickClassification?: () => void;
  defaultOpenCategory?: boolean;
}) {
  const options = useCaseConfigOptionsQuery();
  if (form && options.data) {
    return (
      <GarageCaseConfigForm
        record={record}
        options={options.data}
        baseline={form.baseline}
        draft={form.draft}
        onChange={form.onChange}
        disabled={form.saving}
        defaultOpenCategory={defaultOpenCategory}
      />
    );
  }
  return (
    <GarageCaseAttributes
      record={record}
      options={options.data}
      loading={options.isPending}
      failed={Boolean(options.error)}
      onClickClassification={onClickClassification}
    />
  );
}

export function buildCreateGeneralFields(
  createConfig: GarageCaseCreateSidePanelConfig,
  t: (key: string, fallback: string) => string,
) {
  return {
    caseCodeField: (
      <V2Input
        aria-label={t("v2.garageCaseSidePanel.general.caseCode", "Số chứng từ")}
        value={createConfig.caseCode}
        disabled={createConfig.saving}
        placeholder={t(
          "v2.garageCasesPage.create.caseCodePlaceholder",
          "Tự sinh nếu để trống",
        )}
        onChange={(e) => createConfig.onCaseCodeChange(e.target.value)}
      />
    ),
    branchField: (
      <ProcurementBranchPicker
        value={createConfig.branch.id}
        label={createConfig.branch.name}
        viewing={false}
        locked={createConfig.saving}
        onChange={(id, name) => createConfig.onBranchChange({ id, name })}
      />
    ),
    notesField: (
      <GarageCaseNotesField
        inline
        value={createConfig.configDraft.internalNotes}
        disabled={createConfig.saving}
        onChange={(internalNotes) =>
          createConfig.onConfigChange({
            ...createConfig.configDraft,
            internalNotes,
          })
        }
      />
    ),
  };
}
