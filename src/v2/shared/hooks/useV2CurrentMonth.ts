import * as React from "react";
import { currentV2Month } from "@/v2/shared/utils/v2MonthFilter";

const CHECK_INTERVAL_MS = 60_000;

/** Tháng hiện tại `yyyy-MM`, tự đổi khi sang tháng dù trang mở qua đêm hoặc máy vừa thức dậy. */
export function useV2CurrentMonth(): string {
  const [month, setMonth] = React.useState(() => currentV2Month());
  React.useEffect(() => {
    const check = () => setMonth(currentV2Month());
    const timer = window.setInterval(check, CHECK_INTERVAL_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return month;
}
