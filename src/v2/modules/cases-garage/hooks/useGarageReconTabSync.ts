import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { invalidateCaseData } from "../api/queries/invalidateCaseData";

const CHANNEL = "garage-reconciliation";

/** Trang đối soát ở tab riêng vừa ghi xong: báo các tab ERP khác cùng trình duyệt. */
export function announceGarageReconApplied() {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage("applied");
  channel.close();
}

/** Lấy lại số liệu phiếu, thu chi và lịch sử khi trang đối soát ở tab khác vừa ghi. */
export function useGarageReconTabSync() {
  const client = useQueryClient();
  React.useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return undefined;
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = () => void invalidateCaseData(client, false);
    return () => channel.close();
  }, [client]);
}
