import {
  GarageCaseAttributes,
  GarageCaseConfigForm,
  GarageCaseNotesField,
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
import { useCaseConfigOptionsQuery } from "../../api/queries/useCaseConfigOptionsQuery";
import type { GarageCaseConfigFormState } from "../../hooks/useGarageCaseConfigEdit";

export type GarageCaseQuickFocus = "classification";

/** Phần của cột phải: `top` (cảnh báo, Thông tin chung), `bottom` (thuộc tính), `footer` (hiệu quả, tổng kết). */
export type GarageCaseSidePanelPart = "top" | "bottom" | "footer";

export interface GarageCaseSidePanelProps {
  record: GarageCaseDetail;
  performance: GarageCasePerformanceProps;
  /** Chế độ Tài chính chỉ giữ thông tin chung và hiệu quả kinh doanh, bỏ thuộc tính. */
  financialsOnly?: boolean;
  /** Có giá trị khi đang sửa cấu hình. */
  form?: GarageCaseConfigFormState;
  /** Sửa 9 field chung ngay trong Thông tin chung (chỉ ở tab Chi tiết khi edit). */
  headerEdit?: GarageCaseGeneralHeaderEdit;
  /** Click vào Phân loại ở view mode để tự bật edit & mở dropdown. */
  onQuickEdit?: (field: GarageCaseQuickFocus) => void;
  /** Dropdown cần mở sẵn ngay khi chuyển từ view sang edit. */
  focusField?: GarageCaseQuickFocus | null;
  /** Chỉ hiện một phần (tab Chi tiết đặt hai phần ở hai hàng); bỏ trống là cả cột. */
  part?: GarageCaseSidePanelPart;
}

function ConnectedAttributes({
  record,
  form,
  onClickClassification,
  defaultOpenCategory,
}: {
  record: GarageCaseDetail;
  form?: GarageCaseConfigFormState;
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

/** Cột phải của drawer phiếu dịch vụ. */
export function GarageCaseSidePanel({
  record,
  performance,
  financialsOnly,
  form,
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
  const showTop = !part || part === "top";
  const showBottom = !part || part === "bottom";
  const showFooter = !part || part === "footer";
  return (
    <>
      {showTop && <GarageCaseWarningsSection codes={record.dataWarnings} />}
      {showTop && (
        <GarageCaseGeneralInfo
          record={record}
          editing={Boolean(form)}
          receptionSlot={
            canReadReceptions ? (
              <CaseReceptionLink
                caseId={record.id}
                editing={Boolean(form || headerEdit)}
              />
            ) : undefined
          }
          hideCustomer={!financialsOnly}
          hideVehicle={!financialsOnly}
          headerEdit={!financialsOnly ? headerEdit : undefined}
          statusSlot={<GarageCaseStatusBadge status={record.statusName} />}
          notesField={
            form ? (
              <GarageCaseNotesField
                inline
                value={form.draft.internalNotes}
                disabled={form.saving}
                onChange={(internalNotes) =>
                  form.onChange({ ...form.draft, internalNotes })
                }
              />
            ) : undefined
          }
        />
      )}
      {showBottom && !financialsOnly && (
        <ConnectedAttributes
          record={record}
          form={form}
          onClickClassification={
            onQuickEdit ? () => onQuickEdit("classification") : undefined
          }
          defaultOpenCategory={focusField === "classification"}
        />
      )}
      {showFooter && <GarageCasePerformance {...performance} />}
      {showFooter && (
        <DrawerSection
          collapsible
          title={t(
            "v2.garageCaseEntry.summaryTitle",
            "Tổng kết & cơ cấu chi phí",
          )}
        >
          <V2Stack gap="sm">
            <GarageQuoteSummary record={record} wide={part === "footer"} />
            <GarageQuoteCostStructure {...performance} />
          </V2Stack>
        </DrawerSection>
      )}
    </>
  );
}
