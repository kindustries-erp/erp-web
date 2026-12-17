import { useCallback } from "react";
import { GarageCaseDrawerSection } from "@/v2/core/cases-garage";
import { GarageCaseOpenIntent } from "../components/garage-case-customer-panel";
import type { useGarageCaseDrawerView } from "./useGarageCaseDrawerView";
import {
  GarageCaseDrawerTab,
  useGarageCaseOpenParam,
} from "./useGarageCaseOpenParam";

/**
 * Mở một phiếu từ trong drawer. Chọn chính phiếu đang mở thì URL không đổi, nên chuyển tab tại
 * chỗ; chọn phiếu khác thì đổi `?open=` và nút Back quay về phiếu trước.
 */
export function useGarageCaseSelection(
  currentId: string,
  view: ReturnType<typeof useGarageCaseDrawerView>,
) {
  const { open } = useGarageCaseOpenParam();
  const { setSection } = view;

  return useCallback(
    (caseId: string, intent: GarageCaseOpenIntent) => {
      const financials = intent === GarageCaseOpenIntent.FINANCIALS;
      const edit = intent === GarageCaseOpenIntent.EDIT;
      if (caseId === currentId && !edit) {
        setSection(
          financials
            ? GarageCaseDrawerSection.FINANCIALS
            : GarageCaseDrawerSection.DETAIL,
        );
        return;
      }
      open(caseId, {
        tab: financials ? GarageCaseDrawerTab.FINANCIALS : undefined,
        edit,
      });
    },
    [currentId, open, setSection],
  );
}
