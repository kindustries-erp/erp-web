import { useCallback } from "react";
import type { PageKey } from "@/shared/types";
import { pageToPath } from "@/shared/utils/pageUrl";
import { openAppPath } from "@/core/config/appStore/openAppPath";
import {
  parseV2BranchNavId,
  parseV2ProcessNavId,
} from "@/v2/shared/types/v2-nav.type";

/** Mở trang quy trình của một phân hệ, tùy chọn bung sẵn một câu "Tôi muốn…". */
export const openSectionProcess = (group: string, intent?: string) =>
  openAppPath(pageToPath("workflow", undefined, { group, intent }));

/**
 * Mở một mục menu theo id: mục "Quy trình" (`workflow:<group>`), mục trang dùng chung kèm chi nhánh
 * (`branch:<mã>:<pageKey>`, mở trang với `?branch=<mã>`), còn lại là PageKey.
 */
export function openShellNavItem(
  id: string,
  navigate: (page: PageKey) => void,
): void {
  const group = parseV2ProcessNavId(id);
  if (group) return openSectionProcess(group);
  const scoped = parseV2BranchNavId(id);
  if (scoped) {
    return openAppPath(
      pageToPath(scoped.page as PageKey, undefined, { branch: scoped.branch }),
    );
  }
  navigate(id as PageKey);
}

/**
 * Điều hướng của menu shell: mục thường mở trang theo id, mục "Quy trình"
 * (id `workflow:<group>`) và tên nhóm có `processGroup` mở trang quy trình.
 */
export function useV2ShellNavigate(navigate: (page: PageKey) => void) {
  const handleNavigate = useCallback(
    (item: { id: string }) => {
      openShellNavItem(item.id, navigate);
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
