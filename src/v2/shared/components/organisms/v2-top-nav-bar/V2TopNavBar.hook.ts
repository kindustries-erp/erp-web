import * as React from "react";
import type { V2NavItem, V2NavSectionData } from "@/v2/shared/types";

export const MORE_SECTION_ID = "__more__";

export function sectionContainsNavId(
  section: V2NavSectionData,
  activeId?: string,
): boolean {
  if (!activeId) return false;
  const check = (items: V2NavItem[]): boolean =>
    items.some(
      (it) => it.id === activeId || (it.children ? check(it.children) : false),
    );
  return check(section.items);
}

export function isSingleDirectSection(section: V2NavSectionData): boolean {
  return (
    section.items.length === 1 &&
    (!section.items[0].children || section.items[0].children.length === 0)
  );
}

export function useV2TopNavBar(sections: V2NavSectionData[]) {
  const [openSectionId, setOpenSectionId] = React.useState<string | null>(null);
  const [maxVisible, setMaxVisible] = React.useState<number>(sections.length);
  const containerRef = React.useRef<HTMLElement | null>(null);
  const navAreaRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    const el = navAreaRef.current;
    if (!el || typeof ResizeObserver === "undefined") {
      setMaxVisible(sections.length);
      return;
    }
    const compute = (width: number) => {
      if (width <= 0) {
        setMaxVisible(sections.length);
        return;
      }
      const estimatedSlots = Math.max(1, Math.floor((width - 88) / 116));
      setMaxVisible(
        estimatedSlots >= sections.length ? sections.length : estimatedSlots,
      );
    };
    compute(el.clientWidth);
    const observer = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width ?? el.clientWidth;
      compute(w);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [sections.length]);

  React.useEffect(() => {
    if (!openSectionId) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenSectionId(null);
    };
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenSectionId(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [openSectionId]);

  const visibleSections = React.useMemo(
    () => sections.slice(0, maxVisible),
    [sections, maxVisible],
  );
  const overflowSections = React.useMemo(
    () => sections.slice(maxVisible),
    [sections, maxVisible],
  );

  const activeOpenSection = React.useMemo(
    () =>
      openSectionId && openSectionId !== MORE_SECTION_ID
        ? (visibleSections.find((s) => s.id === openSectionId) ?? null)
        : null,
    [openSectionId, visibleSections],
  );

  return {
    containerRef,
    navAreaRef,
    openSectionId,
    setOpenSectionId,
    visibleSections,
    overflowSections,
    activeOpenSection,
  };
}
