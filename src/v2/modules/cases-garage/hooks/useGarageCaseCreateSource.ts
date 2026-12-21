import {
  applyGarageCaseAdvisor,
  createGarageCaseCloneDraft,
  createNewGarageCaseEntryDraft,
  withGarageCaseDefaultAdvisor,
  type GarageCaseEntryDraft,
} from "@/v2/core/cases-garage";
import { useReceptionCaseDraftQuery } from "@/v2/modules/vehicle-receptions-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCaseDetailQuery } from "../api/queries/useCaseDetailQueries";
import { useGarageCaseCurrentAdvisor } from "./useGarageCaseCurrentAdvisor";

export interface GarageCaseCreateSourceParams {
  /** Phiếu tiếp nhận để điền sẵn và gắn khi lưu. */
  fromReception: string | null;
  /** Phiếu dịch vụ được nhân bản (chỉ điền sẵn, không gắn gì). */
  cloneFrom?: string | null;
}

/**
 * Nguồn điền sẵn của form tạo phiếu: phiếu tiếp nhận (`case-draft`), phiếu dịch vụ được nhân bản
 * (chi tiết phiếu) hoặc không có (form trống). `key` đổi thì form dựng lại bản nháp.
 */
export function useGarageCaseCreateSource({
  fromReception,
  cloneFrom = null,
}: GarageCaseCreateSourceParams) {
  const { t } = useV2Translation();
  const cloneId = fromReception ? null : cloneFrom;
  const reception = useReceptionCaseDraftQuery(fromReception);
  const original = useCaseDetailQuery(cloneId ?? "");
  const query = fromReception ? reception : cloneId ? original : null;
  const ready = !query || !!query.data;

  const me = useGarageCaseCurrentAdvisor();

  /** Cố vấn của phiếu mới là người đang đăng nhập; phiếu tiếp nhận đã có cố vấn thì giữ. */
  const buildDraft = (): GarageCaseEntryDraft => {
    if (!cloneId || !original.data)
      return createNewGarageCaseEntryDraft(
        withGarageCaseDefaultAdvisor(reception.data ?? {}, me),
      );
    const draft = createGarageCaseCloneDraft(original.data);
    return me
      ? { ...draft, header: applyGarageCaseAdvisor(draft.header, me) }
      : draft;
  };

  const errorFallback = cloneId
    ? t(
        "v2.garageCasesPage.create.cloneFailed",
        "Không tải được phiếu dịch vụ cần nhân bản",
      )
    : t(
        "v2.garageCasesPage.create.draftFailed",
        "Không lấy được dữ liệu phiếu tiếp nhận",
      );

  return {
    key: fromReception
      ? `reception:${fromReception}`
      : cloneId
        ? `clone:${cloneId}`
        : "",
    ready,
    buildDraft,
    /** Phân loại điền sẵn: phiếu nhân bản giữ phân loại của phiếu gốc. */
    categoryId: cloneId ? (original.data?.categoryId ?? null) : null,
    receptionNo: reception.data?.extraData?.reception?.receptionNo ?? null,
    /** Mã phiếu gốc khi nhân bản (hiện ở tiêu đề). */
    cloneCode: cloneId ? (original.data?.caseCode ?? null) : null,
    loading: !!query && query.isLoading,
    loadError: query?.error
      ? extractV2ApiError(query.error, errorFallback)
      : null,
  };
}
