import { useMemo } from "react";
import type { PageKey } from "@/shared/types";
import { useT } from "@/core/i18n";
import {
  type V2BreadcrumbItem,
  resolveV2BreadcrumbsFromSections,
} from "@/v2/shared/components";
import type { useV2ShellNavSections } from "@/v2/app/layouts/v2-app-layout/navigation";

export const PAGE_KEY_NAV_ALIASES: Partial<Record<PageKey, string>> = {
  "erp-permissions-core": "permission",
  "garage-dashboard": "garage-cases-legacy",
};

/** Breadcrumb theo cây menu; bấm một cấp mở popover menu của cấp đó. */
export function useV2ShellBreadcrumbs(
  currentPage: PageKey,
  sections: ReturnType<typeof useV2ShellNavSections>,
  onMenuNavigate: (item: { id: string }) => void,
): V2BreadcrumbItem[] {
  const t = useT();

  return useMemo(() => {
    const resolvedNavId = PAGE_KEY_NAV_ALIASES[currentPage] ?? currentPage;
    const fromSections = resolveV2BreadcrumbsFromSections(
      sections,
      resolvedNavId,
      { onMenuNavigate },
    );

    if (fromSections.length > 0) {
      return fromSections;
    }

    if (currentPage === "workflow") {
      return [{ label: t("nav.items.workflow", "Quy trình") }];
    }

    return [
      { label: t("nav.items.dashboard", "Tổng quan") },
      { label: String(currentPage) },
    ];
  }, [currentPage, sections, t, onMenuNavigate]);
}
