import * as React from "react";
import {
  activeGarageCaseLines,
  buildGarageCaseEntrySavePlan,
  createGarageCaseEntryDraft,
  createGarageCaseLineDraft,
  createNewGarageCaseLineDraft,
  GarageCaseEntrySaveStep,
  isGarageCaseEntryPlanEmpty,
  validateGarageCaseEntryDraft,
  type GarageCaseDetail,
  type GarageCaseEntryDraft,
  type GarageCaseEntryErrors,
  type GarageCaseEntryLineDraft,
  type GarageCaseHeaderDraft,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  CaseEntrySaveError,
  useCaseEntryMutations,
} from "../api/queries/useCaseEntryMutations";
import { useGarageCaseConfigEdit } from "./useGarageCaseConfigEdit";

interface Session {
  caseId: string;
  header: GarageCaseHeaderDraft;
  /** Null: bảng theo dòng đang lưu (sau khi lưu dòng lỗi giữa chừng). */
  lines: GarageCaseEntryLineDraft[] | null;
  errors: GarageCaseEntryErrors | null;
}

type EntryEditInput = Parameters<typeof useGarageCaseConfigEdit>[0];

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

const FAILED_KEYS: Record<GarageCaseEntrySaveStep, [string, string]> = {
  [GarageCaseEntrySaveStep.HEADER]: [
    "v2.garageCasesPage.toast.entryFailedHeader",
    "Không lưu được thông tin đầu phiếu",
  ],
  [GarageCaseEntrySaveStep.LINES]: [
    "v2.garageCasesPage.toast.entryFailedLines",
    "Không lưu hết được dòng hạng mục; đã tải lại bảng theo dữ liệu đã lưu",
  ],
  [GarageCaseEntrySaveStep.CONFIG]: [
    "v2.garageCasesPage.toast.entryFailedConfig",
    "Đã lưu phiếu nhưng không lưu được cấu hình ERP",
  ],
};

const linesOf = (record: GarageCaseDetail) =>
  activeGarageCaseLines(record.services).map(createGarageCaseLineDraft);

/**
 * Một phiên sửa cho cả drawer: cấu hình ERP ở cột phải và nhập liệu (đầu phiếu, bảng hạng mục).
 * Một nút Lưu gửi tuần tự header → dòng → cấu hình; lỗi giữa chừng thì giữ phiên để lưu tiếp.
 */
export function useGarageCaseEntryEdit(input: EntryEditInput) {
  const { caseId, record } = input;
  const { t } = useV2Translation();
  const {
    payload: configPayload,
    form,
    ...config
  } = useGarageCaseConfigEdit(input);
  const mutations = useCaseEntryMutations(caseId);
  const seq = React.useRef(0);
  const [stored, setStored] = React.useState<Session | null>(null);

  // Phiên cấu hình mở (kể cả từ URL) thì mở theo bản nháp nhập liệu; đóng thì bỏ.
  const active = config.editing && record ? stored : null;
  if (stored && (!config.editing || stored.caseId !== caseId)) setStored(null);
  if (config.editing && record && stored?.caseId !== caseId) {
    const { header, lines } = createGarageCaseEntryDraft(record);
    setStored({ caseId, header, lines, errors: null });
  }

  const draft: GarageCaseEntryDraft | null =
    active && record
      ? { header: active.header, lines: active.lines ?? linesOf(record) }
      : null;
  const plan =
    draft && record
      ? buildGarageCaseEntrySavePlan(record, draft, configPayload)
      : null;
  const dirty = Boolean(plan && !isGarageCaseEntryPlanEmpty(plan));
  const update = (patch: Partial<Session>) =>
    setStored((current) => current && { ...current, ...patch });

  const save = async () => {
    if (!plan || !draft || !dirty || mutations.saving) return;
    const errors = validateGarageCaseEntryDraft(draft, record);
    update({ errors });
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
    try {
      await mutations.saveEntry(plan);
      toast(
        t("v2.garageCasesPage.toast.entrySaved", "Đã lưu phiếu"),
        "success",
      );
      config.onCancel();
    } catch (error) {
      const step =
        error instanceof CaseEntrySaveError
          ? error.step
          : GarageCaseEntrySaveStep.HEADER;
      // Dòng có thể đã lưu một phần: bảng theo dữ liệu mới để không thêm trùng.
      if (step === GarageCaseEntrySaveStep.LINES) update({ lines: null });
      const [key, fallback] = FAILED_KEYS[step];
      const cause = error instanceof CaseEntrySaveError ? error.cause : error;
      toast(extractV2ApiError(cause, t(key, fallback)), "destructive");
    }
  };

  const revert = async (target: { lineId?: string; fields?: string[] }) => {
    try {
      await mutations.revert(target);
      toast(
        t("v2.garageCasesPage.toast.reverted", "Đã về giá trị KGara"),
        "success",
      );
    } catch (error) {
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.revertFailed",
            "Không về được giá trị KGara",
          ),
        ),
        "destructive",
      );
    }
  };

  return {
    ...config,
    dirty: dirty || config.dirty,
    saving: mutations.saving,
    onSave: () => void save(),
    form,
    entry: draft
      ? {
          draft,
          errors: active?.errors ?? null,
          onHeaderChange: (header: GarageCaseHeaderDraft) => update({ header }),
          onLinesChange: (lines: GarageCaseEntryLineDraft[]) =>
            update({ lines }),
          onAddLine: (productTypeCode?: string) => {
            seq.current += 1;
            update({
              lines: [
                ...draft.lines,
                createNewGarageCaseLineDraft(seq.current, productTypeCode),
              ],
            });
          },
        }
      : undefined,
    /** Về KGara chỉ khi không sửa và có quyền; bỏ trống thì ẩn nút. */
    onRevert: !config.editing && config.onStart ? revert : undefined,
    reverting: mutations.reverting,
  };
}

export type GarageCaseEntryFormState = NonNullable<
  ReturnType<typeof useGarageCaseEntryEdit>["entry"]
>;
