import * as React from "react";
import { GarageCaseDrawerSection } from "@/v2/core/cases-garage";
import { GarageCaseDrawerTab } from "./useGarageCaseOpenParam";

const initialState = (caseId: string, openTab: GarageCaseDrawerTab) => ({
  key: `${caseId}|${openTab}`,
  section:
    openTab === GarageCaseDrawerTab.FINANCIALS
      ? GarageCaseDrawerSection.FINANCIALS
      : GarageCaseDrawerSection.DETAIL,
});

/** Tab đang chọn; đổi phiếu hoặc đổi `openTab` thì về mặc định. */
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

  return {
    section: state.section,
    setSection,
  };
}
