import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  applyGarageCaseLinesChange,
  createNewGarageCaseLineDraft,
  garageCaseNewLineTaxRate,
  GarageCaseEntrySaveStep,
  validateGarageCaseEntryDraft,
  type GarageCaseConfigDraft,
  type GarageCaseConfigOptions,
  type GarageCaseCreatePayload,
  type GarageCaseEntryDraft,
  type GarageCaseEntryErrors,
  type GarageCaseEntryForm,
} from "@/v2/core/cases-garage";
import { useCreateCaseFromReceptionMutation } from "@/v2/modules/vehicle-receptions-garage";
import { useV2GarageDefaultBranchQuery } from "@/v2/shared/hooks/useV2GarageDefaultBranchQuery";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { casesApi } from "../api/casesApi";
import { casesKeys } from "../api/queries/casesKeys";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";
import { GARAGE_CASE_ENTRY_FAILED_KEYS } from "./garageCaseEntrySave.config";
import {
  buildCreateConfigPayload,
  buildCreatePayload,
  EMPTY_CONFIG,
} from "./garageCaseCreatePayload.helper";
import { useGarageCaseCreateSource } from "./useGarageCaseCreateSource";
import { useGarageCasePlateLookup } from "./useGarageCasePlateLookup";

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

/** Phiếu phải là phiếu ERP (SĐT bắt buộc), không phải phiếu đồng bộ KGara. */
const NATIVE = { origin: "NATIVE" } as const;
interface Session {
  /** Nguồn điền sẵn của bản nháp (chuỗi rỗng: phiếu độc lập); đổi thì dựng lại bản nháp. */
  key: string;
  /** Số chứng từ tự nhập; rỗng thì backend tự sinh (`GR-PDVYYMM-XXXX`, xe ngoài `OJ-PDVYYMM-XXXX`). */
  caseCode: string;
  draft: GarageCaseEntryDraft;
  errors: GarageCaseEntryErrors | null;
  /** Cấu hình & ghi chú ERP; lưu bằng `PATCH :id/config` ngay sau khi tạo. */
  config: GarageCaseConfigDraft;
  /** Chi nhánh người dùng chọn; null là giữ chi nhánh mặc định của garage. */
  branch: { id: string; name: string } | null;
  dirty: boolean;
}

/**
 * Form tạo phiếu dịch vụ. `fromReception` có thì điền sẵn từ phiếu tiếp nhận (`case-draft`)
 * và Lưu gọi `create-case` của phiếu đó (tạo và gắn trong một transaction);
 * `cloneFrom` có thì điền sẵn từ phiếu dịch vụ đó (nhân bản) và Lưu gọi `POST /cases-garage`;
 * chi nhánh của phiếu điền sẵn chi nhánh mặc định của garage, không theo chi nhánh đang chọn trên shell;
 * `branchId` (chi nhánh đang chọn) chỉ là header khi tạo từ phiếu tiếp nhận;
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
  const defaultBranch = useV2GarageDefaultBranchQuery();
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
      caseCode: "",
      draft: source.buildDraft(),
      errors: null,
      config: { ...EMPTY_CONFIG, categoryId: source.categoryId },
      branch: null,
      dirty: false,
    });
  }
  const active = session?.key === key ? session : null;
  const branch = active?.branch ?? defaultBranch.data ?? { id: "", name: "" };

  const update = (patch: Partial<Omit<Session, "key">>) =>
    setSession((s) => s && { ...s, ...patch, dirty: true });
  // Ghép trên nháp mới nhất: nhiều thay đổi trong cùng một lần bấm (vd. chọn bên bảo hiểm đổi cả
  // báo giá lẫn đầu phiếu) không đè nhau.
  const updateDraft = (fn: (draft: Session["draft"]) => Session["draft"]) =>
    setSession((s) => s && { ...s, draft: fn(s.draft), dirty: true });
  const plateLookup = useGarageCasePlateLookup(setSession, active?.key);

  const saving = createMutation.isPending || fromReceptionMutation.isPending;

  // Phiếu đã tạo: lỗi cấu hình/ghi chú chỉ báo, không chặn mở phiếu (sửa lại được ở drawer chi tiết).
  const saveConfig = async (caseId: string, config: GarageCaseConfigDraft) => {
    const options = qc.getQueryData<GarageCaseConfigOptions>(
      casesKeys.configOptions(),
    );
    const configPayload = buildCreateConfigPayload(config, options);
    if (Object.keys(configPayload).length === 0) return;
    try {
      await casesApi.updateConfig(caseId, configPayload);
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
    const payload = buildCreatePayload({ ...active, branchId: branch.id });
    try {
      let caseId: string | null;
      let caseCode: string | null | undefined;
      let promoted = false;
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
        promoted = result.promoted === true;
      }
      if (caseId) await saveConfig(caseId, active.config);
      await invalidateCaseData(qc);
      // Xe đang ở Tiếp nhận trên bảng xưởng: API ghi lên phiếu đó (giữ mã) thay vì tạo phiếu thứ hai.
      toast(
        promoted
          ? t("v2.garageCasesPage.create.promoted", {
              defaultValue:
                "Đã chuyển phiếu {{code}} từ Tiếp nhận sang Báo giá",
              code: caseCode ?? "",
            })
          : t("v2.garageCasesPage.create.created", {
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
        onHeaderChange: (header) => updateDraft((d) => ({ ...d, header })),
        onQuoteChange: (quote) => updateDraft((d) => ({ ...d, quote })),
        onLinesChange: (lines) =>
          updateDraft((d) => applyGarageCaseLinesChange(d, lines)),
        onQuoteAndLinesChange: (quote, lines) =>
          updateDraft((d) => ({ ...d, quote, lines })),
        plateLookup,
        onAddLine: (productTypeCode) => {
          seq.current += 1;
          const next = seq.current;
          updateDraft((d) => ({
            ...d,
            lines: [
              ...d.lines,
              createNewGarageCaseLineDraft(
                next,
                productTypeCode,
                garageCaseNewLineTaxRate(d, NATIVE),
              ),
            ],
          }));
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
    caseCode: active?.caseCode ?? "",
    setCaseCode: (caseCode: string) => update({ caseCode }),
    branch,
    setBranch: (next: { id: string; name: string }) => update({ branch: next }),
    config: active?.config ?? EMPTY_CONFIG,
    setConfig: (config: GarageCaseConfigDraft) => update({ config }),
    categoryId: active?.config.categoryId ?? null,
    setCategoryId: (categoryId: string | null) =>
      update({
        config: { ...(active?.config ?? EMPTY_CONFIG), categoryId },
      }),
    dirty: !!active?.dirty,
    saving,
    save: () => void save(),
  };
}
