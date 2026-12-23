import * as React from "react";
import { currentCaseMonth } from "../domain/caseDefaultFilter";

const CHECK_INTERVAL_MS = 60_000;

/** Tháng hiện tại `yyyy-MM`, tự đổi khi sang tháng dù trang mở qua đêm hoặc máy vừa thức dậy. */
export function useCurrentCaseMonth(): string {
  const [month, setMonth] = React.useState(() => currentCaseMonth());
  React.useEffect(() => {
    const check = () => setMonth(currentCaseMonth());
    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return month;
}
