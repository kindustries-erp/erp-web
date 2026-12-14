import { ChevronDown } from "lucide-react";
import {
  GarageCaseAttributes,
  GarageCaseConfigForm,
  GarageCaseNotesField,
  GarageCaseGeneralInfo,
  GarageCasePerformance,
  GarageCaseStatusBadge,
  GarageCaseStatusSelect,
  GarageCaseWarningsSection,
  type GarageCaseDetail,
  type GarageCaseDrawerStatusChange,
  type GarageCaseGeneralHeaderEdit,
  type GarageCasePerformanceProps,
} from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Icon } from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { CaseReceptionLink } from "@/v2/modules/vehicle-receptions-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { cn } from "@/v2/shared/utils/cn";
import { useCaseConfigOptionsQuery } from "../../api/queries/useCaseConfigOptionsQuery";
import type { GarageCaseConfigFormState } from "../../hooks/useGarageCaseConfigEdit";

export type GarageCaseQuickFocus = "status" | "classification";

export interface GarageCaseSidePanelProps {
  record: GarageCaseDetail;
  performance: GarageCasePerformanceProps;
  /** Chế độ Tài chính chỉ giữ thông tin chung và hiệu quả kinh doanh, bỏ thuộc tính. */
  financialsOnly?: boolean;
  /** Có giá trị khi đang sửa cấu hình. */
  form?: GarageCaseConfigFormState;
  /** Sửa 9 field chung ngay trong Thông tin chung (chỉ ở tab Chi tiết khi edit). */
  headerEdit?: GarageCaseGeneralHeaderEdit;
  /** Cho phép đổi trạng thái ngay trong thân drawer khi ở chế độ sửa. */
  statusChange?: GarageCaseDrawerStatusChange;
  /** Click vào Trạng thái hoặc Phân loại ở view mode để tự bật edit & mở dropdown. */
  onQuickEdit?: (field: GarageCaseQuickFocus) => void;
  /** Dropdown cần mở sẵn ngay khi chuyển từ view sang edit. */
  focusField?: GarageCaseQuickFocus | null;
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
  statusChange,
  onQuickEdit,
  focusField,
}: GarageCaseSidePanelProps) {
  const { t } = useV2Translation();
  const canReadReceptions = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.READ,
  });
  return (
    <>
      <GarageCaseWarningsSection codes={record.dataWarnings} />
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
        statusSlot={
          form && statusChange ? (
            <GarageCaseStatusSelect
              {...statusChange}
              popoverAlign="end"
              defaultOpen={focusField === "status"}
            />
          ) : onQuickEdit ? (
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              aria-label={t(
                "v2.garageCases.statusSelect.label",
                "Trạng thái phiếu",
              )}
              className={cn(
                "inline-flex h-6 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors hover:border-primary hover:bg-surface-hover hover:text-primary",
                record.statusName?.trim()
                  ? "border border-border bg-muted text-foreground"
                  : "border border-dashed border-border bg-transparent text-muted-fg",
              )}
              onClick={() => onQuickEdit("status")}
            >
              <V2Text
                as="span"
                color="inherit"
                className="text-xs font-medium leading-none"
              >
                {record.statusName?.trim() || "—"}
              </V2Text>
              <V2Icon
                icon={ChevronDown}
                size={12}
                className="shrink-0 opacity-70"
              />
            </V2Button>
          ) : (
            <GarageCaseStatusBadge status={record.statusName} />
          )
        }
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
      {!financialsOnly && (
        <ConnectedAttributes
          record={record}
          form={form}
          onClickClassification={
            onQuickEdit ? () => onQuickEdit("classification") : undefined
          }
          defaultOpenCategory={focusField === "classification"}
        />
      )}
      <GarageCasePerformance {...performance} />
    </>
  );
}
