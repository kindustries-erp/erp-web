import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  applyGarageCaseLinesChange,
  buildGarageCaseCreatePayload,
  createNewGarageCaseLineDraft,
  GarageCaseEntrySaveStep,
  validateGarageCaseEntryDraft,
  type GarageCaseEntryDraft,
  type GarageCaseEntryErrors,
  type GarageCaseCreatePayload,
  type GarageCaseEntryForm,
} from "@/v2/core/cases-garage";
import { useCreateCaseFromReceptionMutation } from "@/v2/modules/vehicle-receptions-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { casesApi } from "../api/casesApi";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";
import { GARAGE_CASE_ENTRY_FAILED_KEYS } from "./garageCaseEntrySave.config";
import { useGarageCaseCreateSource } from "./useGarageCaseCreateSource";

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

/** Phiếu phải là phiếu ERP (SĐT bắt buộc), không phải phiếu đồng bộ KGara. */
const NATIVE = { origin: "NATIVE" } as const;

interface Session {
  /** Nguồn điền sẵn của bản nháp (chuỗi rỗng: phiếu độc lập); đổi thì dựng lại bản nháp. */
  key: string;
  draft: GarageCaseEntryDraft;
  errors: GarageCaseEntryErrors | null;
  /** Phân loại ERP; lưu bằng `PATCH :id/config` ngay sau khi tạo (endpoint tính lại phân loại và luật OJ). */
  categoryId: string | null;
  dirty: boolean;
}

/**
 * Form tạo phiếu dịch vụ. `fromReception` có thì điền sẵn từ phiếu tiếp nhận (`case-draft`)
 * và Lưu gọi `create-case` của phiếu đó (tạo và gắn trong một transaction);
 * `cloneFrom` có thì điền sẵn từ phiếu dịch vụ đó (nhân bản) và Lưu gọi `POST /cases-garage`;
 * `branchId` (chi nhánh đang chọn) gắn cho phiếu tạo từ phiếu tiếp nhận để xe hiện trên bảng xưởng;
 * không có nguồn thì form trống và Lưu gọi `POST /cases-garage`.
 * Chưa ghi gì cho tới khi bấm Lưu. Lưu xong gọi `onCreated(caseId)`.
 */
export function useGarageCaseCreate(
  fromReception: string | null,
  onCreated: (caseId: string) => void,
  cloneFrom: string | null = null,
  branchId?: string,
) {
  const { t } = useV2Translation();
  const qc = useQueryClient();
  const source = useGarageCaseCreateSource({ fromReception, cloneFrom });
  const { key } = source;
  const fromReceptionMutation = useCreateCaseFromReceptionMutation();
  const createMutation = useMutation({
    mutationFn: (payload: GarageCaseCreatePayload) => casesApi.create(payload),
  });
  const seq = React.useRef(0);
  const [session, setSession] = React.useState<Session | null>(null);

  // Dựng bản nháp một lần cho mỗi nguồn: phiếu độc lập ngay, có nguồn thì khi nguồn đã tải xong.
  if (source.ready && session?.key !== key) {
    setSession({
      key,
      draft: source.buildDraft(),
      errors: null,
      categoryId: source.categoryId,
      dirty: false,
    });
  }
  const active = session?.key === key ? session : null;

  const update = (patch: Partial<Omit<Session, "key">>) =>
    setSession((s) => s && { ...s, ...patch, dirty: true });

  const saving = createMutation.isPending || fromReceptionMutation.isPending;

  // Phiếu đã tạo: lỗi phân loại chỉ báo, không chặn mở phiếu (sửa lại được ở drawer chi tiết).
  const saveCategory = async (caseId: string, categoryId: string) => {
    try {
      await casesApi.updateConfig(caseId, { categoryId });
    } catch (error) {
      const [key, fallback] =
        GARAGE_CASE_ENTRY_FAILED_KEYS[GarageCaseEntrySaveStep.CONFIG];
      toast(extractV2ApiError(error, t(key, fallback)), "destructive");
    }
  };

  const save = async () => {
    if (!active || saving) return;
    const errors = validateGarageCaseEntryDraft(active.draft, NATIVE);
    setSession((s) => s && { ...s, errors });
    if (errors) {
      toast(
        t(
          "v2.garageCasesPage.toast.entryInvalid",
          "Kiểm tra lại các ô báo đỏ trước khi lưu",
        ),
        "destructive",
      );
      return;
    }
    const payload = buildGarageCaseCreatePayload(active.draft);
    try {
      let caseId: string | null;
      let caseCode: string | null | undefined;
      if (fromReception) {
        const reception = await fromReceptionMutation.mutateAsync({
          receptionId: fromReception,
          payload,
          branchId,
        });
        caseId = reception.caseId;
        caseCode = reception.caseCode;
      } else {
        const result = await createMutation.mutateAsync(payload);
        caseId = result.data.id;
        caseCode = result.data.caseCode;
      }
      if (caseId && active.categoryId)
        await saveCategory(caseId, active.categoryId);
      await invalidateCaseData(qc);
      toast(
        t("v2.garageCasesPage.create.created", {
          defaultValue: "Đã tạo phiếu dịch vụ {{code}}",
          code: caseCode ?? "",
        }),
        "success",
      );
      if (caseId) onCreated(caseId);
    } catch (error) {
      toast(
        extractV2ApiError(
          error,
          t("v2.garageCasesPage.create.failed", "Không tạo được phiếu dịch vụ"),
        ),
        "destructive",
      );
    }
  };

  const form: GarageCaseEntryForm | undefined = active
    ? {
        draft: active.draft,
        errors: active.errors,
        onHeaderChange: (header) =>
          update({ draft: { ...active.draft, header } }),
        onQuoteChange: (quote) => update({ draft: { ...active.draft, quote } }),
        onLinesChange: (lines) =>
          update({ draft: applyGarageCaseLinesChange(active.draft, lines) }),
        onAddLine: (productTypeCode) => {
          seq.current += 1;
          update({
            draft: {
              ...active.draft,
              lines: [
                ...active.draft.lines,
                createNewGarageCaseLineDraft(seq.current, productTypeCode),
              ],
            },
          });
        },
      }
    : undefined;

  return {
    form,
    /** Mã phiếu tiếp nhận nguồn (hiện ở tiêu đề). */
    receptionNo: source.receptionNo,
    /** Mã phiếu gốc khi nhân bản (hiện ở tiêu đề). */
    cloneCode: source.cloneCode,
    loading: source.loading,
    /** Nguồn không dùng được (phiếu tiếp nhận đã gắn RO, phiếu gốc không tồn tại...). */
    loadError: source.loadError,
    categoryId: active?.categoryId ?? null,
    setCategoryId: (categoryId: string | null) => update({ categoryId }),
    dirty: !!active?.dirty,
    saving,
    save: () => void save(),
  };
}
