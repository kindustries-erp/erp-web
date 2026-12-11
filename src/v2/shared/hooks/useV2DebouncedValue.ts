import { useEffect, useState } from "react";

const DEFAULT_DELAY_MS = 300;

/** Giá trị trễ `delay` ms sau lần đổi cuối (gõ tìm kiếm rồi mới gọi server). */
export const useV2DebouncedValue = <T>(
  value: T,
  delay: number = DEFAULT_DELAY_MS,
): T => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};
