import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import type {
  GarageCaseDetail,
  GarageCaseListItem,
  GarageCasePrintKind,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { casesApi } from "../api/casesApi";
import { casesKeys } from "../api/queries/casesKeys";
import { useGarageCasePrint } from "../components/garage-case-print";

const STALE_TIME = 30_000;

/**
 * Tải chi tiết phiếu dịch vụ (tận dụng cache React Query) rồi kích hoạt hộp thoại in A4 từ dòng bảng.
 */
export function useGarageCaseRowPrint() {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const [record, setRecord] = React.useState<GarageCaseDetail | undefined>(
    undefined,
  );
  const printer = useGarageCasePrint(record);
  const { print } = printer;

  const printRow = React.useCallback(
    async (item: GarageCaseListItem, kind: GarageCasePrintKind) => {
      try {
        const detail = await queryClient.ensureQueryData({
          queryKey: casesKeys.detailResource(item.id, "record"),
          queryFn: () => casesApi.detail(item.id),
          staleTime: STALE_TIME,
        });
        setRecord(detail);
        print(kind, detail);
      } catch (error) {
        useV2ToastStore.getState().showToast({
          title: extractV2ApiError(
            error,
            t(
              "v2.garageCasesPage.toast.loadFailed",
              "Không tải được chi tiết phiếu để in",
            ),
          ),
          variant: "destructive",
        });
      }
    },
    [queryClient, print, t],
  );

  return { printer, printRow };
}
