import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  suggestTemplateCode,
  toTemplateForm,
  type CheckTemplateFormValue,
} from "../../../domain/rules/checkTemplateForm.rule";
import { RESULTS_BY_TYPE } from "../../../domain/rules/receptionStatus.rule";
import {
  CheckResultType,
  VehicleBodyType,
} from "../../../domain/types/vehicleReception.types";
import type { CheckTemplateFormModalProps } from "./CheckTemplateFormModal";

/** State form khối/hạng mục/góc chụp: nạp lại mỗi lần mở, gợi ý mã từ tên đến khi sửa tay mã. */
export function useCheckTemplateFormModal(
  p: Pick<CheckTemplateFormModalProps, "open" | "kind" | "section" | "row">,
) {
  const { t } = useV2Translation();
  const k = (key: string) => t(`v2.vehicleReceptions.settings.${key}`);
  const isCreate = !p.row;
  const [form, setForm] = React.useState<CheckTemplateFormValue>(() =>
    toTemplateForm(p.kind, p.section?.id ?? null, p.row),
  );
  const [codeTouched, setCodeTouched] = React.useState(false);
  React.useEffect(() => {
    if (!p.open) return;
    setForm(toTemplateForm(p.kind, p.section?.id ?? null, p.row));
    setCodeTouched(false);
  }, [p.open, p.kind, p.section, p.row]);

  const patch = (v: Partial<CheckTemplateFormValue>) =>
    setForm((cur) => ({ ...cur, ...v }));
  const changeName = (name: string) =>
    patch(
      isCreate && !codeTouched
        ? { name, code: suggestTemplateCode(name) }
        : { name },
    );
  const changeCode = (code: string) => {
    setCodeTouched(true);
    patch({ code: code.toUpperCase() });
  };

  const bodyOptions = Object.values(VehicleBodyType).map((v) => ({
    value: v,
    label: t(`v2.vehicleReceptions.bodyType.${v}`),
  }));
  const resultTypeOptions = Object.values(CheckResultType).map((v) => ({
    value: v,
    label: t(`v2.vehicleReceptions.resultType.${v}`),
  }));
  const resultOptions = (
    RESULTS_BY_TYPE[p.section?.resultType ?? CheckResultType.OK_NG] ?? []
  ).map((v) => ({ value: v, label: t(`v2.vehicleReceptions.result.${v}`) }));

  return {
    t,
    k,
    f: (key: string) => k(`fields.${key}`),
    isCreate,
    form,
    patch,
    changeName,
    changeCode,
    bodyOptions,
    resultTypeOptions,
    resultOptions,
  };
}
