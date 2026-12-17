import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  applyGarageCasePreviousCase,
  type GarageCaseEntryDraft,
  type GarageCasePlateCompletionNote,
  type GarageCasePlateLookup,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { casesApi } from "../api/casesApi";
import { casesKeys } from "../api/queries/casesKeys";

interface DraftSession {
  draft: GarageCaseEntryDraft;
  dirty: boolean;
}

/**
 * Gợi ý biển số đã từng làm cho form tạo phiếu. Chọn thì tải phiếu cũ và điền khách, xe
 * vào bản nháp mới nhất (cập nhật theo hàm để không ghi đè thay đổi lúc đang tải), và giữ ghi chú
 * sửa chữa lần trước của biển để nhắc; bấm mã phiếu cũ mở drawer chi tiết chồng lên form.
 * `sessionKey` đổi (mở form mới) thì bỏ ghi chú cũ.
 */
export function useGarageCasePlateLookup<S extends DraftSession>(
  setSession: React.Dispatch<React.SetStateAction<S | null>>,
  sessionKey?: string,
): GarageCasePlateLookup {
  const { t } = useV2Translation();
  const qc = useQueryClient();
  const [previousNote, setPreviousNote] =
    React.useState<GarageCasePlateCompletionNote | null>(null);
  React.useEffect(() => setPreviousNote(null), [sessionKey]);

  return React.useMemo<GarageCasePlateLookup>(
    () => ({
      suggest: (q) => casesApi.plateSuggest(q),
      previousNote,
      clearPreviousNote: () => setPreviousNote(null),
      onOpenCase: (caseId) =>
        useV2GlobalDocumentDrawerStore
          .getState()
          .openGlobalDocument({ docType: "garage_case", recordId: caseId }),
      pick: async ({ caseId, lastCompletionNote }) => {
        setPreviousNote(lastCompletionNote ?? null);
        try {
          const previous = await qc.fetchQuery({
            queryKey: casesKeys.detailResource(caseId, "record"),
            queryFn: () => casesApi.detail(caseId),
            staleTime: 30_000,
          });
          setSession(
            (s) =>
              s && {
                ...s,
                draft: applyGarageCasePreviousCase(s.draft, previous),
                dirty: true,
              },
          );
        } catch (error) {
          useV2ToastStore.getState().showToast({
            title: extractV2ApiError(
              error,
              t(
                "v2.garageCasesPage.create.previousFailed",
                "Không tải được phiếu cũ của biển số này",
              ),
            ),
            variant: "destructive",
          });
        }
      },
    }),
    [qc, t, setSession, previousNote],
  );
}
