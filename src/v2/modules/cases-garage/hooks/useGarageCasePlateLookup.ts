import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  applyGarageCasePreviousCase,
  type GarageCaseEntryDraft,
  type GarageCasePlateLookup,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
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
 * vào bản nháp mới nhất (cập nhật theo hàm để không ghi đè thay đổi lúc đang tải).
 */
export function useGarageCasePlateLookup<S extends DraftSession>(
  setSession: React.Dispatch<React.SetStateAction<S | null>>,
): GarageCasePlateLookup {
  const { t } = useV2Translation();
  const qc = useQueryClient();

  return React.useMemo<GarageCasePlateLookup>(
    () => ({
      suggest: (q) => casesApi.plateSuggest(q),
      pick: async ({ caseId }) => {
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
    [qc, t, setSession],
  );
}
