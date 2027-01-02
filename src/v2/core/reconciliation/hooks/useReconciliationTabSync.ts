import * as React from "react";

/** Trang đối soát ở tab riêng vừa ghi xong: báo các tab ERP khác cùng trình duyệt. */
export function announceReconciliationApplied(name: string) {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(name);
  channel.postMessage("applied");
  channel.close();
}

/** Gọi `onApplied` khi trang đối soát ở tab khác vừa ghi; `name` là kênh riêng của từng module. */
export function useReconciliationTabSync(name: string, onApplied: () => void) {
  const latest = React.useRef(onApplied);
  React.useLayoutEffect(() => {
    latest.current = onApplied;
  });
  React.useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return undefined;
    const channel = new BroadcastChannel(name);
    channel.onmessage = () => latest.current();
    return () => channel.close();
  }, [name]);
}
