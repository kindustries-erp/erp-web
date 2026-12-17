import * as React from "react";
import { useV2GlobalDocumentDrawerStore } from "@/v2/shared/stores/useV2GlobalDocumentDrawerStore";
import { navigateV2Url, updateV2SearchParams } from "@/v2/shared/utils/v2Url";

/** Trang Hoạt động garage, nơi gắn drawer phiếu tiếp nhận. */
const GARAGE_PAGE = "/cases-garage";
const RECEPTION = "reception";
/** Tham số drawer phiếu dịch vụ (`useGarageCaseOpenParam`); không import module đó để tránh phụ thuộc vòng. */
const CASE_PARAMS = [
  "open",
  "openTab",
  "openMode",
  "fromReception",
  "cloneFrom",
];

/**
 * Từ phiếu dịch vụ mở phiếu tiếp nhận đã gắn: đóng phiếu dịch vụ, đặt `reception=<id>` (nút Back quay lại).
 * Phiếu dịch vụ mở từ trang khác (drawer toàn cục) thì chuyển sang trang Hoạt động garage.
 */
export function useOpenLinkedReception(caseId: string) {
  return React.useCallback(
    (receptionId: string) => {
      const { openDocuments, closeGlobalDocument } =
        useV2GlobalDocumentDrawerStore.getState();
      openDocuments
        .filter((d) => d.docType === "garage_case" && d.recordId === caseId)
        .forEach((d) => closeGlobalDocument(d.slotId));
      if (window.location.pathname !== GARAGE_PAGE) {
        navigateV2Url(
          `${GARAGE_PAGE}?tab=receptions&${RECEPTION}=${receptionId}`,
        );
        return;
      }
      updateV2SearchParams((search) => {
        CASE_PARAMS.forEach((p) => search.delete(p));
        search.set(RECEPTION, receptionId);
      }, "push");
    },
    [caseId],
  );
}
