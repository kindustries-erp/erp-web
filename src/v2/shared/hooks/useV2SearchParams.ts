import { useMemo, useRef, useSyncExternalStore } from "react";
import { subscribeV2Url } from "@/v2/shared/utils/v2Url";
import { useV2DrawerHostTab } from "@/v2/shared/context/V2DrawerHostTabContext";

const getSnapshot = () => window.location.search;
const getServerSnapshot = () => "";

/**
 * Query string hiện tại, tự cập nhật khi V2 đổi URL hoặc người dùng bấm Back/Forward.
 * Khi tab gốc đang bị ẩn (keep-alive cho drawer pin/minimize), đóng băng search cuối cùng
 * để drawer đọc state từ URL không bị tự đóng khi user chuyển sang trang khác.
 */
export function useV2SearchParams(): URLSearchParams {
  const hostTab = useV2DrawerHostTab();
  const liveSearch = useSyncExternalStore(
    subscribeV2Url,
    getSnapshot,
    getServerSnapshot,
  );
  const frozenSearchRef = useRef(liveSearch);
  if (hostTab.isActive) {
    frozenSearchRef.current = liveSearch;
  }
  const effectiveSearch = hostTab.isActive
    ? liveSearch
    : frozenSearchRef.current;
  return useMemo(() => new URLSearchParams(effectiveSearch), [effectiveSearch]);
}
