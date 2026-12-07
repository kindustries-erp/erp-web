import * as React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import { useV2SearchParams } from "./useV2SearchParams";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const refKey = (resource: string, ref: string) =>
  ["v2-record-ref", resource, ref] as const;

export interface UseV2RecordRefOptions {
  /** Phân biệt các loại chứng từ trong cache */
  resource: string;
  /** Tra bản ghi theo số chứng từ (link được tải lại hoặc gửi cho người khác) */
  fetchByCode: (code: string) => Promise<{ id: string }>;
  /** Tham số URL đang giữ chứng từ */
  param?: string;
}

/**
 * URL giữ số chứng từ cho gọn, còn code bên trong vẫn chạy bằng id. Nơi mở drawer ghi id lên URL;
 * `showCode` đổi thành số khi đã tải được chi tiết.
 */
export function useV2RecordRef({
  resource,
  fetchByCode,
  param = "open",
}: UseV2RecordRefOptions) {
  const client = useQueryClient();
  const ref = useV2SearchParams().get(param);
  const code = ref && ref !== "new" && !UUID.test(ref) ? ref : null;
  const lookup = useQuery({
    queryKey: refKey(resource, code ?? ""),
    queryFn: async () => (await fetchByCode(code as string)).id,
    enabled: !!code,
    staleTime: Infinity,
    retry: false,
  });
  // Không tra được thì đưa nguyên số xuống, để drawer báo lỗi tải như một link hỏng.
  const id = code ? (lookup.data ?? (lookup.isError ? code : null)) : ref;

  /** URL đang trỏ tới đúng bản ghi này (bằng id hoặc bằng số) */
  const isShowing = React.useCallback(
    (recordId: string) => {
      const current = new URLSearchParams(window.location.search).get(param);
      return (
        !!current &&
        (current === recordId ||
          client.getQueryData(refKey(resource, current)) === recordId)
      );
    },
    [client, param, resource],
  );

  const showCode = React.useCallback(
    (recordId: string, recordCode: string) => {
      if (!isShowing(recordId)) return;
      client.setQueryData(refKey(resource, recordCode), recordId);
      updateV2SearchParams((search) => search.set(param, recordCode));
    },
    [client, isShowing, param, resource],
  );

  return { ref, id: id || null, isShowing, showCode };
}
