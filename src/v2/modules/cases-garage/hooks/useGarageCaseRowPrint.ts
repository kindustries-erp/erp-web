import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  findGarageCaseMissingCostLines,
  GarageCasePrintKind,
  type GarageCaseDetail,
  type GarageCaseListItem,
} from "@/v2/core/cases-garage";
import { resolveVatRate } from "@/v2/core/vat-rates";
import { vatRatesQueryOptions } from "@/v2/modules/vat-rate-settings";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { casesApi } from "../api/casesApi";
import { casesKeys } from "../api/queries/casesKeys";
import { useGarageCasePrint } from "../components/garage-case-print";
import { useGarageCaseOpenParam } from "./useGarageCaseOpenParam";

const STALE_TIME = 30_000;

/**
 * Tải chi tiết phiếu dịch vụ (tận dụng cache React Query) rồi kích hoạt hộp thoại in A4 từ dòng bảng.
 * Lợi nhuận dự kiến còn thiếu giá vốn thì mở phiếu kèm modal nhập giá vốn, không in ngay.
 */
export function useGarageCaseRowPrint() {
  const { t } = useV2Translation();
  const queryClient = useQueryClient();
  const [record, setRecord] = React.useState<GarageCaseDetail | undefined>(
    undefined,
  );
  const printer = useGarageCasePrint(record);
  const { print } = printer;
  const { open } = useGarageCaseOpenParam();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });

  const printRow = React.useCallback(
    async (item: GarageCaseListItem, kind: GarageCasePrintKind) => {
      try {
        // fetchQuery (không phải ensureQueryData) để tải lại khi phiếu vừa được sửa.
        // Bản in tính thuế phần bảo hiểm theo mức đang cài: chưa tải được mức thuế thì báo lỗi, không in ra 0%.
        const [saved, vatRates] = await Promise.all([
          queryClient.fetchQuery({
            queryKey: casesKeys.detailResource(item.id, "record"),
            queryFn: () => casesApi.detail(item.id),
            staleTime: STALE_TIME,
          }),
          queryClient.fetchQuery(vatRatesQueryOptions),
        ]);
        const detail = {
          ...saved,
          defaultVatRate: resolveVatRate(vatRates, saved.completedAt),
        };
        const missing =
          kind === GarageCasePrintKind.EXPECTED_PROFIT
            ? findGarageCaseMissingCostLines(detail).length
            : 0;
        if (missing && canUpdate) {
          open(item.id, { profit: true });
          return;
        }
        if (missing) {
          useV2ToastStore.getState().showToast({
            title: t("v2.garageCasesPage.toast.costMissing", {
              defaultValue:
                "Còn {{count}} hạng mục chưa có giá vốn. Cần người có quyền sửa phiếu nhập trước khi in.",
              count: missing,
            }),
            variant: "destructive",
          });
          return;
        }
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
    [queryClient, print, t, open, canUpdate],
  );

  return { printer, printRow };
}
