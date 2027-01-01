import * as React from "react";
import { listenCaseDataChanged } from "../api/queries/garageCaseChannel";

/** Phiếu dịch vụ vừa sửa ở tab khác: gọi `onChanged` khi người dùng quay lại trang đối soát. */
export function useGarageReconCaseChanges(onChanged: () => void) {
  const latest = React.useRef(onChanged);
  React.useLayoutEffect(() => {
    latest.current = onChanged;
  });
  React.useEffect(() => {
    let stale = false;
    const run = () => {
      if (!stale || document.hidden) return;
      stale = false;
      latest.current();
    };
    const stop = listenCaseDataChanged(() => {
      stale = true;
      run();
    });
    document.addEventListener("visibilitychange", run);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", run);
    };
  }, []);
}
