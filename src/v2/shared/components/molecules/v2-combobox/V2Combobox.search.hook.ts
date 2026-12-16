import { useCallback, useEffect, useRef, useState } from "react";

export const V2_COMBOBOX_SEARCH_DEBOUNCE_MS = 300;

/**
 * Trì hoãn `onSearchChange` để gõ liền một từ chỉ gọi server một lần. Xóa hết chữ thì báo ngay.
 * `pending` là đang chờ gửi, để danh sách không báo "Không có kết quả" quá sớm.
 */
export function useV2ComboboxSearch(
  onSearchChange: ((query: string) => void) | undefined,
  delay: number = V2_COMBOBOX_SEARCH_DEBOUNCE_MS,
) {
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const latest = useRef(onSearchChange);
  latest.current = onSearchChange;

  useEffect(() => () => clearTimeout(timer.current), []);

  const report = useCallback(
    (query: string) => {
      if (!latest.current) return;
      clearTimeout(timer.current);
      const send = () => {
        setPending(false);
        latest.current?.(query);
      };
      if (!query || delay <= 0) return send();
      setPending(true);
      timer.current = setTimeout(send, delay);
    },
    [delay],
  );

  return { report, pending };
}
