import { useCallback } from "react";
import type { PageKey } from "@/shared/types";
import { pageToPath } from "@/shared/utils/pageUrl";
import { openAppPath } from "@/core/config/appStore/openAppPath";
import { parseV2ProcessNavId } from "@/v2/shared/types/v2-nav.type";

/** Mở trang quy trình của một phân hệ, tùy chọn bung sẵn một câu "Tôi muốn…". */
export const openSectionProcess = (group: string, intent?: string) =>
  openAppPath(pageToPath("workflow", undefined, { group, intent }));

/**
 * Điều hướng của menu shell: mục thường mở trang theo id, mục "Quy trình"
 * (id `workflow:<group>`) và tên nhóm có `processGroup` mở trang quy trình.
 */
export function useV2ShellNavigate(navigate: (page: PageKey) => void) {
  const handleNavigate = useCallback(
    (item: { id: string }) => {
      const group = parseV2ProcessNavId(item.id);
      if (group) openSectionProcess(group);
      else navigate(item.id as PageKey);
    },
    [navigate],
  );

  const handleSectionOpen = useCallback(
    (section: { processGroup?: string }) => {
      if (section.processGroup) openSectionProcess(section.processGroup);
    },
    [],
  );

  return { handleNavigate, handleSectionOpen };
}
