import * as React from "react";
import { useQueryClient, type QueryKey } from "@tanstack/react-query";

/** Hàm làm mới các query theo khóa gốc, dùng cho nút Làm mới (ví dụ số liệu tab chip). */
export function useV2InvalidateQueries(...queryKeys: QueryKey[]): () => void {
  const client = useQueryClient();
  const keysRef = React.useRef(queryKeys);
  keysRef.current = queryKeys;
  return React.useCallback(() => {
    keysRef.current.forEach(
      (queryKey) => void client.invalidateQueries({ queryKey }),
    );
  }, [client]);
}
