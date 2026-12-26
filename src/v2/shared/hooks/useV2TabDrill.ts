import { useCallback, useState } from "react";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  clearV2TablePrefix,
  writeV2TableQuery,
} from "@/v2/shared/utils/v2TableUrl";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

/**
 * Từ biểu đồ nhảy sang tab bảng với bộ lọc sẵn: thay toàn bộ query của tab đích trên URL.
 * Bảng chỉ đọc URL lúc dựng, nên page phải đưa `resetKeyOf(tab)` vào `resetKey` của tab đó.
 */
export function useV2TabDrill() {
  const [versions, setVersions] = useState<Record<string, number>>({});

  const drill = useCallback(
    (
      tabKey: string,
      query: Partial<V2TableQuery>,
      /** Tham số ngoài bảng của tab đích; `null` là xóa. */
      params: Record<string, string | null> = {},
    ) => {
      updateV2SearchParams((search) => {
        search.set("tab", tabKey);
        clearV2TablePrefix(search, tabKey);
        writeV2TableQuery(search, createInitialQuery(query), tabKey);
        Object.entries(params).forEach(([name, value]) =>
          value === null ? search.delete(name) : search.set(name, value),
        );
      }, "push");
      setVersions((v) => ({ ...v, [tabKey]: (v[tabKey] ?? 0) + 1 }));
    },
    [],
  );
  const resetKeyOf = (tabKey: string) => String(versions[tabKey] ?? 0);

  return { drill, resetKeyOf };
}
