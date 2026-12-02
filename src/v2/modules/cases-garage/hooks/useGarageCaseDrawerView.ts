import * as React from "react";
import {
  GarageCaseDetailView,
  GarageCaseDrawerSection,
} from "@/v2/core/cases-garage";
import { GarageCaseDrawerTab } from "./useGarageCaseOpenParam";

const initialState = (caseId: string, openTab: GarageCaseDrawerTab) => ({
  key: `${caseId}|${openTab}`,
  section: GarageCaseDrawerSection.DETAIL,
  detailView:
    openTab === GarageCaseDrawerTab.FINANCIALS
      ? GarageCaseDetailView.FINANCIALS
      : GarageCaseDetailView.QUOTE,
});

/** Tab và chế độ xem đang chọn; đổi phiếu hoặc đổi `openTab` thì về mặc định. */
export function useGarageCaseDrawerView(
  caseId: string,
  openTab: GarageCaseDrawerTab,
) {
  const [stored, setStored] = React.useState(() =>
    initialState(caseId, openTab),
  );
  let state = stored;
  if (stored.key !== `${caseId}|${openTab}`) {
    state = initialState(caseId, openTab);
    setStored(state);
  }

  const setSection = React.useCallback(
    (section: GarageCaseDrawerSection) =>
      setStored((current) => ({ ...current, section })),
    [],
  );
  const setDetailView = React.useCallback(
    (detailView: GarageCaseDetailView) =>
      setStored((current) => ({ ...current, detailView })),
    [],
  );

  return {
    section: state.section,
    detailView: state.detailView,
    setSection,
    setDetailView,
  };
}
