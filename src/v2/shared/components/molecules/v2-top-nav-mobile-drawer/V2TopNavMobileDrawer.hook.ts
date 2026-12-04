import * as React from "react";
import type { V2NavItem, V2NavSectionData } from "@/v2/shared/types";

export function flattenMobileNavItems(items: V2NavItem[]): V2NavItem[] {
  return items.flatMap((it) =>
    it.children && it.children.length > 0 ? it.children : [it],
  );
}

export function useV2TopNavMobileDrawer(
  open: boolean,
  sections: V2NavSectionData[],
) {
  const [query, setQuery] = React.useState("");
  const [expandedId, setExpandedId] = React.useState<string | null>(
    () => sections[0]?.id ?? null,
  );

  React.useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const normalizedQuery = query.trim().toLowerCase();
  const filteredSections = React.useMemo(() => {
    if (!normalizedQuery) return sections;
    return sections
      .map((sec) => ({
        ...sec,
        items: flattenMobileNavItems(sec.items).filter((it) =>
          it.label.toLowerCase().includes(normalizedQuery),
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [sections, normalizedQuery]);

  return {
    query,
    setQuery,
    expandedId,
    setExpandedId,
    normalizedQuery,
    filteredSections,
  };
}
