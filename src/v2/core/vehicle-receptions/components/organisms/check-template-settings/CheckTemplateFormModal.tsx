import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2FormField } from "@/v2/shared/components/molecules/v2-form-field";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import {
  isTemplateFormValid,
  type CheckTemplateFormValue,
} from "../../../domain/rules/checkTemplateForm.rule";
import {
  type CheckResultType,
  CheckTemplateKind,
  type VehicleBodyType,
  type CheckTemplate,
  type CheckTemplateSection,
} from "../../../domain/types/vehicleReception.types";
import { useCheckTemplateFormModal } from "./CheckTemplateFormModal.hook";

export interface CheckTemplateFormModalProps {
  open: boolean;
  kind: CheckTemplateKind;
  /** Khối cha khi thêm/sửa hạng mục */
  section?: CheckTemplateSection | null;
  /** Dòng đang sửa; trống là thêm mới */
  row?: CheckTemplate | null;
  saving?: boolean;
  onSubmit: (form: CheckTemplateFormValue) => void;
  onClose: () => void;
}

const TITLE: Record<CheckTemplateKind, string> = {
  [CheckTemplateKind.SECTION]: "addSection",
  [CheckTemplateKind.ITEM]: "addItem",
  [CheckTemplateKind.PHOTO_ANGLE]: "addAngle",
};

/** Form thêm/sửa khối, hạng mục hoặc góc chụp; mã gợi ý từ tên và khóa khi sửa. */
export const CheckTemplateFormModal: React.FC<CheckTemplateFormModalProps> = (
  p,
) => {
  const {
    t,
    k,
    f,
    isCreate,
    form,
    patch,
    changeName,
    changeCode,
    bodyOptions,
    resultTypeOptions,
    resultOptions,
  } = useCheckTemplateFormModal(p);

  return (
    <V2Modal
      open={p.open}
      onOpenChange={(o) => !o && p.onClose()}
      size="md"
      title={isCreate ? k(TITLE[p.kind]) : `${k("edit")}: ${p.row?.name}`}
      footer={
        <>
          <V2Button variant="outline" onClick={p.onClose} disabled={p.saving}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button
            data-testid="template-form-save"
            isLoading={p.saving}
            disabled={!isTemplateFormValid(form)}
            onClick={() => p.onSubmit(form)}
          >
            {t("v2.common.save", "Lưu")}
          </V2Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <V2FormField
          label={f("name")}
          required
          value={form.name}
          onChange={changeName}
        />
        <V2FormField
          label={f("code")}
          required
          uppercase
          disabled={!isCreate}
          helperText={f("codeHint")}
          value={form.code}
          onChange={changeCode}
        />
        {p.kind === CheckTemplateKind.SECTION && (
          <>
            <V2FormField
              type="select"
              label={f("resultType")}
              value={form.resultType}
              options={resultTypeOptions}
              onChange={(v: CheckResultType) => patch({ resultType: v })}
            />
            <V2FormField
              type="switch"
              label={f("allowOtherNote")}
              value={form.allowOtherNote}
              onChange={(v: boolean) => patch({ allowOtherNote: v })}
            />
          </>
        )}
        {p.kind !== CheckTemplateKind.PHOTO_ANGLE && (
          <V2FormField
            type="multi-select"
            label={f("bodyTypes")}
            placeholder={k("allBodyTypes")}
            value={form.bodyTypes}
            options={bodyOptions}
            onChange={(v: VehicleBodyType[]) => patch({ bodyTypes: v })}
          />
        )}
        {p.kind === CheckTemplateKind.ITEM && (
          <>
            <V2FormField
              type="select"
              label={f("defaultResult")}
              clearable
              value={form.defaultResult ?? ""}
              options={resultOptions}
              onChange={(v: string) =>
                patch({
                  defaultResult: (v || null) as typeof form.defaultResult,
                })
              }
            />
            <V2FormField
              type="switch"
              label={f("requirePhotoWhenNg")}
              value={form.requirePhotoWhenNg}
              onChange={(v: boolean) => patch({ requirePhotoWhenNg: v })}
            />
          </>
        )}
        {p.kind === CheckTemplateKind.PHOTO_ANGLE && (
          <V2FormField
            type="switch"
            label={f("isRequired")}
            value={form.isRequired}
            onChange={(v: boolean) => patch({ isRequired: v })}
          />
        )}
        <V2FormField
          type="switch"
          label={f("isActive")}
          value={form.isActive}
          onChange={(v: boolean) => patch({ isActive: v })}
        />
      </div>
    </V2Modal>
  );
};
CheckTemplateFormModal.displayName = "CheckTemplateFormModal";
