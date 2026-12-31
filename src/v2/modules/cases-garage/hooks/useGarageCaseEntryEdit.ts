import * as React from "react";
import {
  activeGarageCaseLines,
  applyGarageCaseLinesChange,
  buildGarageCaseEntrySavePlan,
  buildGarageCaseUserPlan,
  createGarageCaseEntryDraft,
  createGarageCaseLineDraft,
  createNewGarageCaseLineDraft,
  GarageCaseEntrySaveStep,
  garageCaseNewLineTaxRate,
  isGarageCaseEntryPlanEmpty,
  isGarageCaseEntryPlanPriced,
  refreshStaleKgaraQuote,
  validateGarageCaseEntryDraft,
  type GarageCaseDetail,
  type GarageCaseEntryDraft,
  type GarageCaseEntryErrors,
  type GarageCaseEntryLineDraft,
  type GarageCaseHeaderDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseStatus,
} from "@/v2/core/cases-garage";
import { revealV2Section } from "@/v2/shared/components/molecules/v2-section-nav";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  CaseEntrySaveError,
  useCaseEntryMutations,
} from "../api/queries/useCaseEntryMutations";
import { GARAGE_CASE_ENTRY_FAILED_KEYS } from "./garageCaseEntrySave.config";
import { useGarageCaseConfigEdit } from "./useGarageCaseConfigEdit";
import {
  needsGarageCaseInvoiceWarning,
  useGarageCaseInvoiceWarning,
} from "./useGarageCaseInvoiceWarning";

interface Session {
  caseId: string;
  header: GarageCaseHeaderDraft;
  quote: GarageCaseQuoteDraft;
  /** Trạng thái nháp: chỉ gửi lên API khi bấm Lưu thay đổi. */
  status: GarageCaseStatus;
  /** Null: bảng theo dòng đang lưu (sau khi lưu dòng lỗi giữa chừng). */
  lines: GarageCaseEntryLineDraft[] | null;
  errors: GarageCaseEntryErrors | null;
}

type EntryEditInput = Parameters<typeof useGarageCaseConfigEdit>[0] & {
  onCommitStatus?: (status: GarageCaseStatus) => Promise<void>;
};

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

const linesOf = (record: GarageCaseDetail) =>
  activeGarageCaseLines(record.services).map((line) =>
    createGarageCaseLineDraft(line, record.origin),
  );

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
  const { ask, invoiceWarning } = useGarageCaseInvoiceWarning();
  const seq = React.useRef(0);
  const [stored, setStored] = React.useState<Session | null>(null);

  // Phiên cấu hình mở (kể cả từ URL) thì mở theo bản nháp nhập liệu; đóng thì bỏ.
  const active = config.editing && record ? stored : null;
  if (stored && (!config.editing || stored.caseId !== caseId)) setStored(null);
  if (config.editing && record && stored?.caseId !== caseId) {
    const { header, quote, lines } = createGarageCaseEntryDraft(record);
    setStored({
      caseId,
      header,
      quote,
      status: record.status,
      lines,
      errors: null,
    });
  }

  const draft: GarageCaseEntryDraft | null = React.useMemo(
    () =>
      active && record
        ? {
            header: active.header,
            quote: active.quote,
            lines: active.lines ?? linesOf(record),
          }
        : null,
    [active, record],
  );
  const plan = React.useMemo(
    () =>
      draft && record
        ? buildGarageCaseEntrySavePlan(record, draft, configPayload)
        : null,
    [draft, record, configPayload],
  );
  const statusDirty = Boolean(
    active && record && active.status !== record.status,
  );
  // Phiếu cũ còn Nội bộ thanh toán chưa trừ: lưu được dù chưa đổi ô nào, nhưng đóng lại thì không hỏi bỏ thay đổi.
  const canSave =
    Boolean(plan && !isGarageCaseEntryPlanEmpty(plan)) || statusDirty;
  const userPlan = React.useMemo(
    () =>
      draft && record
        ? buildGarageCaseUserPlan(record, draft, configPayload)
        : null,
    [draft, record, configPayload],
  );
  const changed = Boolean(userPlan && !isGarageCaseEntryPlanEmpty(userPlan));
  const dirty = changed || statusDirty || config.dirty;
  const update = (patch: Partial<Session>) =>
    setStored((current) => current && { ...current, ...patch });

  /** Lưu cả phiên; true khi đã lưu xong và dữ liệu phiếu đã tải lại. */
  const save = async (): Promise<boolean> => {
    if (!plan || !userPlan || !draft || !record || !canSave || mutations.saving)
      return false;
    const errors = validateGarageCaseEntryDraft(
      draft,
      record,
      isGarageCaseEntryPlanPriced(userPlan),
    );
    update({ errors });
    if (errors) {
      const firstError = errors.header.length
        ? "customer"
        : errors.quote.length
          ? "quote"
          : "lines";
      revealV2Section(firstError);
      toast(
        t(
          "v2.garageCasesPage.toast.entryInvalid",
          "Kiểm tra lại các ô báo đỏ trước khi lưu",
        ),
        "destructive",
      );
      return false;
    }
    if (needsGarageCaseInvoiceWarning(record, draft.quote) && !(await ask()))
      return false;
    try {
      if (!isGarageCaseEntryPlanEmpty(plan)) {
        await mutations.saveEntry(plan);
      }
      if (statusDirty && active && input.onCommitStatus) {
        await input.onCommitStatus(active.status);
      }
      toast(
        t("v2.garageCasesPage.toast.entrySaved", "Đã lưu phiếu"),
        "success",
      );
      config.onCancel();
      return true;
    } catch (error) {
      const step =
        error instanceof CaseEntrySaveError
          ? error.step
          : GarageCaseEntrySaveStep.HEADER;
      // Dòng mới có thể đã thêm một phần: bảng theo dữ liệu mới để không thêm trùng. Chỉ sửa hoặc xóa dòng cũ thì
      // lưu lại không trùng nên giữ số vừa nhập.
      if (step === GarageCaseEntrySaveStep.LINES && plan.addedLines.length)
        update({ lines: null });
      const [key, fallback] = GARAGE_CASE_ENTRY_FAILED_KEYS[step];
      const cause = error instanceof CaseEntrySaveError ? error.cause : error;
      toast(extractV2ApiError(cause, t(key, fallback)), "destructive");
      return false;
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
    dirty,
    saveDisabled: !canSave,
    invoiceWarning,
    saving: mutations.saving,
    onSave: () => void save(),
    save,
    form,
    entry: draft
      ? {
          draft,
          errors: active?.errors ?? null,
          onHeaderChange: (header: GarageCaseHeaderDraft) => update({ header }),
          onQuoteChange: (quote: GarageCaseQuoteDraft) =>
            update({
              quote: refreshStaleKgaraQuote(record, draft.quote, quote),
            }),
          onLinesChange: (lines: GarageCaseEntryLineDraft[]) => {
            const next = applyGarageCaseLinesChange(draft, lines);
            update({ lines: next.lines, quote: next.quote });
          },
          onQuoteAndLinesChange: (
            quote: GarageCaseQuoteDraft,
            lines: GarageCaseEntryLineDraft[],
          ) =>
            update({
              quote: refreshStaleKgaraQuote(record, draft.quote, quote),
              lines,
            }),
          onAddLine: (productTypeCode?: string) => {
            seq.current += 1;
            update({
              lines: [
                ...draft.lines,
                createNewGarageCaseLineDraft(
                  seq.current,
                  productTypeCode,
                  garageCaseNewLineTaxRate(draft, record),
                ),
              ],
            });
          },
        }
      : undefined,
    /** Về KGara chỉ khi không sửa và có quyền; bỏ trống thì ẩn nút. */
    onRevert: !config.editing && config.onStart ? revert : undefined,
    reverting: mutations.reverting,
    pendingStatus: active?.status,
    onStatusChange: (status: GarageCaseStatus) => update({ status }),
  };
}

export type GarageCaseEntryFormState = NonNullable<
  ReturnType<typeof useGarageCaseEntryEdit>["entry"]
>;
