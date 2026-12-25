import {
  GarageCaseGeneralInfo,
  GarageCaseStatusBadge,
  type GarageCaseDetail,
  type GarageCaseGeneralHeaderEdit,
} from "@/v2/core/cases-garage";
import { CaseReceptionLink } from "@/v2/modules/vehicle-receptions-garage";
import { V2Stack } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { GarageCaseConfigFormState } from "../../hooks/useGarageCaseConfigEdit";
import {
  buildCreateGeneralFields,
  ConnectedCaseAttributes,
  type GarageCaseCreateSidePanelConfig,
} from "./GarageCaseSidePanelFields";
import {
  GarageCaseCompletionNoteField,
  GarageCaseInternalNoteField,
} from "./GarageCaseSidePanelNotes";

export interface GarageCaseManagementPanelProps {
  record: GarageCaseDetail;
  /** Có giá trị khi đang sửa cấu hình. */
  form?: GarageCaseConfigFormState;
  /** Chế độ tạo mới: nhập số chứng từ, chi nhánh, ghi chú nội bộ và thuộc tính. */
  createConfig?: GarageCaseCreateSidePanelConfig;
  /** Sửa các mốc ngày của phiếu. */
  headerEdit?: GarageCaseGeneralHeaderEdit;
}

/**
 * Nhóm quản lý phiếu trong drawer "Thông tin khác": số chứng từ, chi nhánh, trạng thái, phiếu tiếp nhận, mốc ngày,
 * ghi chú, cờ loại trừ và thuộc tính. Dùng chung cho tạo mới và xem/sửa.
 */
export function GarageCaseManagementPanel({
  record,
  form,
  createConfig,
  headerEdit,
}: GarageCaseManagementPanelProps) {
  const { t } = useV2Translation();
  const canReadReceptions = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.READ,
  });
  const attributeForm =
    form ??
    (createConfig && {
      baseline: createConfig.configDraft,
      draft: createConfig.configDraft,
      onChange: createConfig.onConfigChange,
      saving: Boolean(createConfig.saving),
    });
  const createFields =
    createConfig && buildCreateGeneralFields(createConfig, t);
  return (
    <V2Stack
      className="md:flex-row md:items-start md:gap-x-3"
      data-testid="garage-case-management-panel"
    >
      <V2Stack className="md:flex-1">
        <GarageCaseGeneralInfo
          hideCustomer
          hideVehicle
          hideAdvisor
          record={record}
          editing={Boolean(form || createConfig)}
          receptionSlot={
            !createConfig && canReadReceptions ? (
              <CaseReceptionLink
                caseId={record.id}
                editing={Boolean(form || headerEdit)}
              />
            ) : undefined
          }
          caseCodeField={createFields?.caseCodeField}
          branchField={createFields?.branchField}
          headerEdit={headerEdit}
          statusSlot={
            createConfig ? undefined : (
              <GarageCaseStatusBadge status={record.statusName} />
            )
          }
          notesField={
            form ? (
              <GarageCaseInternalNoteField form={form} />
            ) : (
              createFields?.notesField
            )
          }
          completionNoteField={
            form ? <GarageCaseCompletionNoteField form={form} /> : undefined
          }
        />
      </V2Stack>
      {/* Phiếu không có thuộc tính nào thì Thông tin chung chiếm hết hàng. */}
      <V2Stack className="empty:hidden md:flex-1">
        <ConnectedCaseAttributes record={record} form={attributeForm} />
      </V2Stack>
    </V2Stack>
  );
}
