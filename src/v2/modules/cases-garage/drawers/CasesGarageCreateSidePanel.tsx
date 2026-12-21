import {
  GarageCaseConfigForm,
  GarageCaseGeneralInfo,
  GarageCaseNotesField,
  type GarageCaseConfigDraft,
  type GarageCaseDetail,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "@/v2/core/cases-garage";
import { ProcurementBranchPicker } from "@/v2/core/procurement";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useCaseConfigOptionsQuery } from "../api/queries/useCaseConfigOptionsQuery";
import { GarageCaseAdvisorSelect } from "../components/garage-case-advisor-select";

export interface CasesGarageCreateSidePanelProps {
  record: GarageCaseDetail;
  caseCode: string;
  onCaseCodeChange: (caseCode: string) => void;
  /** Chi nhánh của phiếu, điền sẵn chi nhánh mặc định của garage */
  branch: { id: string; name: string };
  onBranchChange: (branch: { id: string; name: string }) => void;
  headerDraft: GarageCaseHeaderDraft;
  headerErrors?: readonly GarageCaseHeaderKey[];
  onHeaderChange: (draft: GarageCaseHeaderDraft) => void;
  configDraft: GarageCaseConfigDraft;
  onConfigChange: (draft: GarageCaseConfigDraft) => void;
  saving?: boolean;
  /** `top`: Thông tin chung; `bottom`: Thuộc tính mặc định; bỏ trống là cả hai. */
  part?: "top" | "bottom";
}

/** Phần phụ của drawer tạo phiếu: Số chứng từ, Thông tin chung, Ghi chú (`top`) và Cấu hình/Thuộc tính ERP (`bottom`). */
export function CasesGarageCreateSidePanel({
  record,
  caseCode,
  onCaseCodeChange,
  branch,
  onBranchChange,
  headerDraft,
  headerErrors,
  onHeaderChange,
  configDraft,
  onConfigChange,
  saving = false,
  part,
}: CasesGarageCreateSidePanelProps) {
  const { t } = useV2Translation();
  const options = useCaseConfigOptionsQuery();

  return (
    <>
      {part !== "bottom" && (
        <GarageCaseGeneralInfo
          record={record}
          editing
          hideCustomer
          hideVehicle
          caseCodeField={
            <V2Input
              aria-label={t(
                "v2.garageCaseSidePanel.general.caseCode",
                "Số chứng từ",
              )}
              value={caseCode}
              disabled={saving}
              placeholder={t(
                "v2.garageCasesPage.create.caseCodePlaceholder",
                "Tự sinh nếu để trống",
              )}
              onChange={(e) => onCaseCodeChange(e.target.value)}
            />
          }
          branchField={
            <ProcurementBranchPicker
              value={branch.id}
              label={branch.name}
              viewing={false}
              locked={saving}
              onChange={(id, name) => onBranchChange({ id, name })}
            />
          }
          headerEdit={{
            origin: "NATIVE",
            draft: headerDraft,
            errors: headerErrors,
            onChange: onHeaderChange,
            advisorSelect: GarageCaseAdvisorSelect,
          }}
          notesField={
            <GarageCaseNotesField
              inline
              value={configDraft.internalNotes}
              disabled={saving}
              onChange={(internalNotes) =>
                onConfigChange({ ...configDraft, internalNotes })
              }
            />
          }
        />
      )}
      {part !== "top" && options.data ? (
        <GarageCaseConfigForm
          record={record}
          options={options.data}
          baseline={configDraft}
          draft={configDraft}
          onChange={onConfigChange}
          disabled={saving}
        />
      ) : null}
    </>
  );
}
