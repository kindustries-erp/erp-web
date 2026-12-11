import * as React from "react";
import {
  buildGarageCaseConfigPayload,
  createGarageCaseConfigDraft,
  type GarageCaseConfigDraft,
  type GarageCaseDetail,
} from "@/v2/core/cases-garage";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCaseConfigMutation } from "../api/queries/useCaseConfigMutation";
import { useCaseConfigOptionsQuery } from "../api/queries/useCaseConfigOptionsQuery";
import { useGarageCaseOpenParam } from "./useGarageCaseOpenParam";

interface Session {
  caseId: string;
  baseline: GarageCaseConfigDraft;
  draft: GarageCaseConfigDraft;
}

interface ConfigEditInput {
  caseId: string;
  record?: GarageCaseDetail;
  /** `openMode=edit` trên URL. */
  openEdit?: boolean;
  /** Gọi khi mở form, để drawer chuyển sang chỗ có form. */
  onStart: () => void;
}

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

/** Bản nháp cấu hình ERP của phiếu đang mở và thao tác lưu. Đổi phiếu thì bỏ bản nháp. */
export function useGarageCaseConfigEdit({
  caseId,
  record,
  openEdit,
  onStart,
}: ConfigEditInput) {
  const { t } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const options = useCaseConfigOptionsQuery().data;
  const { consumeEdit } = useGarageCaseOpenParam();
  const [stored, setStored] = React.useState<Session | null>(null);
  if (stored && stored.caseId !== caseId) setStored(null);
  const session = stored?.caseId === caseId ? stored : null;

  const { save: mutate, isSaving } = useCaseConfigMutation({
    onSuccess: () =>
      toast(
        t("v2.garageCasesPage.toast.configSaved", "Đã lưu cấu hình phiếu"),
        "success",
      ),
    onError: (error) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.configFailed",
            "Không lưu được cấu hình phiếu",
          ),
        ),
        "destructive",
      ),
  });

  const ready = Boolean(canUpdate && record && options);
  const start = () => {
    if (!record || !options || !canUpdate) return;
    const baseline = createGarageCaseConfigDraft(record, options);
    setStored({ caseId, baseline, draft: baseline });
    onStart();
  };
  const cancel = () => setStored(null);

  // Chờ đủ phiếu và cấu hình rồi mới mở form theo URL; không có quyền thì chỉ bỏ tham số.
  const canResolveUrl = Boolean(openEdit && record && (!canUpdate || options));
  React.useEffect(() => {
    if (!canResolveUrl) return;
    if (!session) start();
    consumeEdit();
    // Chỉ chạy khi URL yêu cầu mở form, không chạy lại theo mỗi lần render.
  }, [canResolveUrl]);

  const payload =
    session && record && options
      ? buildGarageCaseConfigPayload(
          record,
          session.baseline,
          session.draft,
          options,
        )
      : {};
  const dirty = Object.keys(payload).length > 0;
  const saving = isSaving(caseId);

  const save = () => {
    if (!dirty || saving) return;
    // Thoát chế độ sửa sau khi dữ liệu đã tải lại, để không chớp số cũ.
    mutate({ id: caseId, payload }, { onSuccess: cancel });
  };

  return {
    editing: Boolean(session),
    dirty,
    /** Phần cấu hình đã đổi, để gộp vào một lần lưu cùng nhập liệu. */
    payload,
    saving,
    onStart: ready ? start : undefined,
    onCancel: cancel,
    onSave: save,
    form: session
      ? {
          baseline: session.baseline,
          draft: session.draft,
          saving,
          onChange: (draft: GarageCaseConfigDraft) =>
            setStored((current) => current && { ...current, draft }),
        }
      : undefined,
  };
}

export type GarageCaseConfigFormState = NonNullable<
  ReturnType<typeof useGarageCaseConfigEdit>["form"]
>;
