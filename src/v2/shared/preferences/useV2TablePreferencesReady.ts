import * as React from "react";
import { loadV2TablePreferences } from "./v2ServerPreferences";

/**
 * Nạp cấu hình bảng mỗi khi có người dùng mới và báo khi đã xong. Bảng chỉ đọc cấu hình
 * lúc dựng, nên khung app phải chờ `true` rồi mới vẽ trang.
 */
export function useV2TablePreferencesReady(userId?: string): boolean {
  const [readyFor, setReadyFor] = React.useState<string>();

  React.useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void loadV2TablePreferences(userId).then(() => {
      if (!cancelled) setReadyFor(userId);
    });
    return () => {
      cancelled = true;
      setReadyFor(undefined);
    };
  }, [userId]);

  return !userId || readyFor === userId;
}
