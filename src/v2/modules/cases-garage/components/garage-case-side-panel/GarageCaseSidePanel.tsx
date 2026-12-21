import {
  GarageCaseGeneralInfo,
  GarageCasePerformance,
  GarageCaseStatusBadge,
  GarageCaseWarningsSection,
  GarageQuoteCostStructure,
  GarageQuoteSummary,
  type GarageCaseDetail,
  type GarageCaseGeneralHeaderEdit,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
import { DrawerSection, V2Stack } from "@/v2/shared/components";
import { CaseReceptionLink } from "@/v2/modules/vehicle-receptions-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { GarageCaseAdvisorSelect } from "../garage-case-advisor-select";
import type { GarageCaseConfigFormState } from "../../hooks/useGarageCaseConfigEdit";
import {
  buildCreateGeneralFields,
  ConnectedCaseAttributes,
  type GarageCaseCreateSidePanelConfig,
  type SidePanelConfigForm,
} from "./GarageCaseSidePanelFields";
import {
  GarageCaseCompletionNoteField,
  GarageCaseInternalNoteField,
} from "./GarageCaseSidePanelNotes";

export type GarageCaseQuickFocus = "classification";
export type { GarageCaseCreateSidePanelConfig };

/**
 * Phần của cột phải:
 * - `detail-right`: cột phải 2-column tab Chi tiết (cảnh báo, Thông tin chung, Thuộc tính mặc định, Hiệu quả kinh doanh).
 * - `summary`: chỉ section Tổng kết & cơ cấu chi phí (đặt ở cuối cột trái).
 * - `top` / `bottom` / `footer`: giữ tương thích phân mảnh theo vùng.
 */
export type GarageCaseSidePanelPart =
  | "top"
  | "bottom"
  | "footer"
  | "detail-right"
  | "summary";

export interface GarageCaseSidePanelProps {
  record: GarageCaseDetail;
  performance?: GarageCasePerformanceProps;
  /** Chế độ Tài chính chỉ giữ thông tin chung và hiệu quả kinh doanh, bỏ thuộc tính. */
  financialsOnly?: boolean;
  /** Có giá trị khi đang sửa cấu hình. */
  form?: GarageCaseConfigFormState;
  /** Chế độ tạo mới: nhập số chứng từ, chi nhánh, ghi chú nội bộ và thuộc tính mặc định. */
  createConfig?: GarageCaseCreateSidePanelConfig;
  /** Sửa 9 field chung ngay trong Thông tin chung (chỉ ở tab Chi tiết khi edit). */
  headerEdit?: GarageCaseGeneralHeaderEdit;
  /** Click vào Phân loại ở view mode để tự bật edit & mở dropdown. */
  onQuickEdit?: (field: GarageCaseQuickFocus) => void;
  /** Dropdown cần mở sẵn ngay khi chuyển từ view sang edit. */
  focusField?: GarageCaseQuickFocus | null;
  /** Chỉ hiện một phần (tab Chi tiết đặt hai phần ở hai hàng); bỏ trống là cả cột. */
  part?: GarageCaseSidePanelPart;
}

/** Cột phải của drawer phiếu dịch vụ (dùng chung cho tạo mới và xem/sửa chi tiết). */
export function GarageCaseSidePanel({
  record,
  performance,
  financialsOnly,
  form,
  createConfig,
  headerEdit,
  onQuickEdit,
  focusField,
  part,
}: GarageCaseSidePanelProps) {
  const { t } = useV2Translation();
  const canReadReceptions = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.READ,
  });
  const showTop = !part || part === "top" || part === "detail-right";
  const showBottom = !part || part === "bottom" || part === "detail-right";
  const showPerformance =
    Boolean(performance) &&
    (!part || part === "footer" || part === "detail-right");
  const showSummary =
    Boolean(performance) && (!part || part === "footer" || part === "summary");
  const attrForm: SidePanelConfigForm | undefined =
    form ??
    (createConfig
      ? {
          baseline: createConfig.configDraft,
          draft: createConfig.configDraft,
          onChange: createConfig.onConfigChange,
          saving: Boolean(createConfig.saving),
        }
      : undefined);
  const createFields = createConfig
    ? buildCreateGeneralFields(createConfig, t)
    : undefined;
  return (
    <>
      {showTop && record.dataWarnings?.length ? (
        <GarageCaseWarningsSection codes={record.dataWarnings} />
      ) : null}
      {showTop && (
        <GarageCaseGeneralInfo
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
          hideCustomer={!financialsOnly}
          hideVehicle={!financialsOnly}
          headerEdit={
            !financialsOnly && headerEdit
              ? { ...headerEdit, advisorSelect: GarageCaseAdvisorSelect }
              : undefined
          }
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
      )}
      {showBottom && !financialsOnly && (
        <ConnectedCaseAttributes
          record={record}
          form={attrForm}
          onClickClassification={
            onQuickEdit ? () => onQuickEdit("classification") : undefined
          }
          defaultOpenCategory={focusField === "classification"}
        />
      )}
      {showPerformance && performance && (
        <GarageCasePerformance {...performance} />
      )}
      {showSummary && performance && (
        <DrawerSection
          collapsible
          title={t(
            "v2.garageCaseEntry.summaryTitle",
            "Tổng kết & cơ cấu chi phí",
          )}
        >
          <V2Stack gap="sm">
            <GarageQuoteSummary
              record={record}
              wide={part === "footer" || part === "summary"}
            />
            <GarageQuoteCostStructure {...performance} />
          </V2Stack>
        </DrawerSection>
      )}
    </>
  );
}
