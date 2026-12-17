import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementApi } from "../../../procurement.types";
import type { ProcurementDrawerAttachments } from "../../../procurement.drawer.type";
import {
  toRequestCreatePayload,
  toRequestHeaderPayload,
  toRequestLinesPayload,
  type ProcurementRequestFormValue,
} from "../../../form/procurementRequest.form";
import {
  showProcurementError,
  showProcurementSuccess,
  showProcurementWarning,
} from "../../../procurement.toast";

export interface UseProcurementRequestSaveInput {
  api: ProcurementApi<unknown>;
  queryKey: string;
  documentId: string | null;
  creating: boolean;
  form: ProcurementRequestFormValue;
  branchOptional: boolean;
  /** Dòng hàng tùy chọn: bỏ dòng trắng, cho gửi 0 dòng */
  linesOptional?: boolean;
  /** Đính kèm của họ; có thì tải `pendingFiles` lên sau khi tạo */
  attachments?: ProcurementDrawerAttachments;
  pendingFiles?: File[];
  /** Loại tài liệu áp cho các tệp chờ */
  pendingCategory?: string;
  onSaved?: (id: string) => void;
  onClose: () => void;
  /** Cập nhật xong (không phải tạo mới): drawer về chế độ xem */
  onUpdated: () => void;
}

export interface ProcurementRequestSaveVars {
  /** true: lưu và gửi duyệt trong một request (Tạo mới / Cập nhật) */
  submit?: boolean;
  /** Người duyệt đã chọn trước; bỏ trống khi khóa duyệt tắt */
  approverId?: string | null;
}

interface SaveResult {
  id: string;
  uploaded: boolean;
  submitted: boolean;
}

/** Tải tệp chờ lên đề nghị vừa tạo; lỗi trả false, không ném (đề nghị đã lưu). */
async function uploadPending(
  id: string,
  attachments: ProcurementDrawerAttachments | undefined,
  files: File[] | undefined,
  category: string | undefined,
): Promise<boolean> {
  if (!attachments || !files?.length) return true;
  try {
    await attachments.api(id).upload(files, category);
    return true;
  } catch {
    return false;
  }
}

/**
 * Lưu đề nghị. Lưu nháp: tạo mới, hoặc cập nhật đầu đề và thay dòng khi còn nháp.
 * Tạo mới / Cập nhật (`submit`): một request `saveAndSubmit`, server lưu rồi gửi duyệt trong một
 * transaction nên lỗi gửi duyệt không để lại nháp mồ côi.
 * Tạo mới có tệp chờ: server đòi tệp khi gửi duyệt, nên đi `create` → tải tệp → `submit`.
 * Tải tệp hoặc gửi duyệt lỗi thì giữ nháp và mở lại nháp đó.
 */
export function useProcurementRequestSave(
  input: UseProcurementRequestSaveInput,
) {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const { api, queryKey, documentId, creating, form, branchOptional } = input;
  const linesOptional = Boolean(input.linesOptional);

  const persist = async (
    vars: ProcurementRequestSaveVars | undefined,
  ): Promise<{ id: string }> => {
    if (vars?.submit && api.saveAndSubmit) {
      const approver = vars.approverId ? { approverId: vars.approverId } : {};
      const body = creating
        ? { ...toRequestCreatePayload(form, linesOptional), ...approver }
        : {
            ...toRequestHeaderPayload(form, branchOptional),
            lines: toRequestLinesPayload(form, linesOptional),
            ...approver,
          };
      return api.saveAndSubmit(creating ? null : documentId, body);
    }
    if (creating)
      return api.create(toRequestCreatePayload(form, linesOptional));
    await api.updateHeader?.(
      documentId!,
      toRequestHeaderPayload(form, branchOptional),
    );
    await api.replaceLines(
      documentId!,
      toRequestLinesPayload(form, linesOptional),
    );
    return { id: documentId! };
  };

  const upload = (id: string) =>
    uploadPending(
      id,
      input.attachments,
      input.pendingFiles,
      input.pendingCategory,
    );

  const run = async (
    vars: ProcurementRequestSaveVars | undefined,
  ): Promise<SaveResult> => {
    const submit = Boolean(vars?.submit);
    const staged =
      creating && Boolean(input.attachments && input.pendingFiles?.length);
    if (!staged) {
      const { id } = await persist(vars);
      return { id, uploaded: true, submitted: submit };
    }
    const { id } = await persist(undefined);
    const uploaded = await upload(id);
    if (!submit || !uploaded) return { id, uploaded, submitted: false };
    try {
      await api.transition(id, "submit", undefined, vars?.approverId);
      return { id, uploaded, submitted: true };
    } catch (error) {
      showProcurementError(
        error,
        t(
          "v2.procurement.attachments.submitFailed",
          "Đã lưu nháp nhưng chưa gửi duyệt được",
        ),
      );
      return { id, uploaded, submitted: false };
    }
  };

  return useMutation<
    SaveResult,
    unknown,
    ProcurementRequestSaveVars | undefined
  >({
    mutationFn: run,
    onSuccess: ({ id, uploaded, submitted }) => {
      showProcurementSuccess(
        submitted
          ? t(
              "v2.procurement.drawer.submittedRequest",
              "Đã gửi duyệt đề nghị mua",
            )
          : t("v2.procurement.drawer.savedRequest", "Đã lưu đề nghị mua"),
      );
      if (!uploaded)
        showProcurementWarning(
          t(
            "v2.procurement.attachments.uploadFailedTitle",
            "Chưa tải được tệp",
          ),
          t(
            "v2.procurement.attachments.uploadFailed",
            "Đề nghị đã lưu nháp, chưa gửi duyệt: tệp đính kèm chưa tải lên được. Tải lại tệp rồi gửi duyệt.",
          ),
        );
      void queryClient.invalidateQueries({ queryKey: [queryKey] });
      if (!creating) input.onUpdated();
      if (input.onSaved) input.onSaved(id);
      else input.onClose();
    },
    onError: (error) =>
      showProcurementError(
        error,
        t("v2.procurement.drawer.saveError", "Không lưu được chứng từ"),
      ),
  });
}
