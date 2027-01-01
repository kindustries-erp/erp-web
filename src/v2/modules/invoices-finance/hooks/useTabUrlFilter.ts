import * as React from "react";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

/**
 * Mục "Bộ lọc" đang chọn của một tab, lưu ở `?<tab>.status=`; `all` thì bỏ khỏi URL.
 * Khung cất mọi khóa `<tab>.*` khi sang tab khác, nên chỉ nhận URL khi đúng tab đó đang mở;
 * nếu không, bảng đang ẩn sẽ bị dựng lại và mất bộ lọc.
 */
export function useTabUrlFilter<T extends string>(
  tabKey: string,
  parse: (value: string | null) => T,
) {
  const params = useV2SearchParams();
  const name = `${tabKey}.status`;
  const fromUrl = params.get("tab") === tabKey ? parse(params.get(name)) : null;
  const last = React.useRef<T>(fromUrl ?? parse(null));
  if (fromUrl !== null) last.current = fromUrl;

  const setFilter = React.useCallback(
    (value: string) => {
      const next = parse(value);
      updateV2SearchParams((search) => {
        if (next === "all") search.delete(name);
        else search.set(name, next);
        search.delete(`${tabKey}.page`);
      });
    },
    [tabKey, name, parse],
  );

  return { filter: last.current, setFilter };
}
