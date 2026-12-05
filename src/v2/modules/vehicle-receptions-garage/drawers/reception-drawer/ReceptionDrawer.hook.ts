import * as React from "react";
import type { GarageCustomerRecord } from "@/v2/core/garage-customers";
import {
  ReceptionStatus,
  canEditHeader,
  type ReceptionDetail,
  type ReceptionFormValue,
} from "@/v2/core/vehicle-receptions";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  useCheckTemplatesQuery,
  useReceptionDetailQuery,
  useVehicleReceptionMutations,
} from "../../api";
import { useReceptionOpenParam } from "../../hooks/useReceptionOpenParam";
import { useReceptionToast } from "../../hooks/useReceptionToast";
import { useNewReceptionDraft } from "./NewReceptionDraft.hook";
import {
  isReceptionFormValid,
  toReceptionForm,
} from "./ReceptionDrawer.helper";

/** Phiếu đang mở (theo URL), form header và lưu header (tạo/sửa). */
export function useReceptionDrawer() {
  const toast = useReceptionToast();
  const param = useReceptionOpenParam();
  const detailQuery = useReceptionDetailQuery(param.openId);
  const detail = param.openId ? detailQuery.data : undefined;
  const templates = useCheckTemplatesQuery();
  const { create, update } = useVehicleReceptionMutations();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE_VEHICLE_RECEPTIONS,
    action: V2ErpAction.UPDATE,
  });
  /** Nhập một trang (không tab): phiếu mới hoặc phiếu còn nháp */
  const entryMode =
    param.isNew || (canUpdate && detail?.status === ReceptionStatus.DRAFT);

  const [editing, setEditing] = React.useState(false);
  const [attempted, setAttempted] = React.useState(false);
  const [form, setForm] = React.useState<ReceptionFormValue>(() =>
    toReceptionForm(detail),
  );
  const newDraft = useNewReceptionDraft(
    param.isNew,
    templates.data,
    form.bodyType,
  );

  React.useEffect(() => {
    setForm(toReceptionForm(detail));
  }, [detail]);
  React.useEffect(() => {
    setEditing(false);
    setAttempted(false);
  }, [param.openValue]);

  const patch = (p: Partial<ReceptionFormValue>) =>
    setForm((f) => ({ ...f, ...p }));
  /** Gõ số khác thì bỏ khách đang gắn; chọn/tra ra khách thì điền mã và tên. */
  const changePhone = (customerPhone: string) =>
    setForm((f) => ({
      ...f,
      customerPhone,
      customerId: null,
      customerCode: "",
    }));
  const resolveCustomer = React.useCallback(
    (c: GarageCustomerRecord) =>
      setForm((f) => ({
        ...f,
        customerId: c.id,
        customerCode: c.code,
        customerName: c.name,
      })),
    [],
  );

  const [saving, setSaving] = React.useState(false);
  /** Lưu header (tạo mới thì kèm checklist + ảnh đã nhập); trả về phiếu sau khi lưu. */
  const save = async (): Promise<ReceptionDetail | null> => {
    setAttempted(true);
    if (!isReceptionFormValid(form)) {
      toast.warn(toast.t("v2.receptionsGarage.drawer.required"));
      return null;
    }
    setSaving(true);
    try {
      if (param.isNew) {
        const created = await create.mutateAsync(form);
        try {
          await newDraft.submit(created);
          toast.ok("created");
        } finally {
          param.replace(created.id);
        }
        return created;
      }
      if (!detail) return null;
      const saved = await update.mutateAsync({ id: detail.id, form });
      toast.ok("saved");
      setEditing(false);
      return saved;
    } catch (error) {
      toast.fail(error);
      return null;
    } finally {
      setSaving(false);
    }
  };

  const formMode = entryMode || editing;
  return {
    t: toast.t,
    open: param.isNew || !!param.openId,
    isNew: param.isNew,
    entryMode,
    close: param.close,
    detail,
    loading: !!param.openId && detailQuery.isLoading,
    angles: templates.data?.photoAngles ?? [],
    newDraft,
    form,
    patch,
    changePhone,
    resolveCustomer,
    attempted,
    formMode,
    canEdit: !!detail && canEditHeader(detail.status),
    startEdit: () => setEditing(true),
    cancelEdit: () => {
      setEditing(false);
      setForm(toReceptionForm(detail));
    },
    save,
    saving: saving || create.isPending || update.isPending,
  };
}

export type ReceptionDrawerController = ReturnType<typeof useReceptionDrawer>;
