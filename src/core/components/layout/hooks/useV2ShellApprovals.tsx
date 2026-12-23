import React, { useMemo } from "react";
import { useAppStore } from "@/core/config/appStore";
import type { PageKey } from "@/shared/types";
import { useApprovalsInboxCountQuery } from "@/v2/modules/approvals-inbox/api/queries/useApprovalsInboxCountQuery";
import { APPROVAL_INBOX_PERMISSIONS } from "@/v2/modules/approvals-inbox/data/approvalPermissions";
import type { V2SidebarSectionData } from "@/v2/shared/components/organisms/v2-sidebar";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ShellApprovalsNode } from "../components/V2ShellApprovalsNode";

export const APPROVALS_PAGE: PageKey = "approvals";
const APPROVALS_HREF = "/approvals";

/** Gắn số chờ duyệt vào mục menu "Chờ duyệt"; các mục khác giữ nguyên. */
export function withApprovalsBadge(
  sections: V2SidebarSectionData[],
  count: number,
): V2SidebarSectionData[] {
  if (count <= 0) return sections;
  return sections.map((section) =>
    section.items.some((item) => item.id === APPROVALS_PAGE)
      ? {
          ...section,
          items: section.items.map((item) =>
            item.id === APPROVALS_PAGE ? { ...item, badgeCount: count } : item,
          ),
        }
      : section,
  );
}

/**
 * Hộp "Chờ tôi duyệt" trên shell: số đếm trên mục menu và nút cạnh chuông thông báo.
 * Người không có quyền duyệt loại nào thì không gọi API và không thấy nút.
 */
export function useV2ShellApprovals(
  sections: V2SidebarSectionData[],
  navigate: (page: PageKey) => void,
) {
  const branchId = useAppStore((s) => s.currentBranchId);
  const canApprove = useV2HasPermission(APPROVAL_INBOX_PERMISSIONS);
  const { data } = useApprovalsInboxCountQuery(
    branchId || undefined,
    canApprove,
  );
  const visible = canApprove && (data?.types.length ?? 0) > 0;
  const count = visible ? (data?.total ?? 0) : 0;

  const badged = useMemo(
    () => withApprovalsBadge(sections, count),
    [sections, count],
  );

  const node = visible ? (
    <V2ShellApprovalsNode
      count={count}
      href={APPROVALS_HREF}
      onOpen={() => navigate(APPROVALS_PAGE)}
    />
  ) : null;

  return { sections: badged, node };
}
