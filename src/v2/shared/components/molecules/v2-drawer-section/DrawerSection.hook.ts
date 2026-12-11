import { useEffect, useState } from "react";
import { useV2SectionReveal } from "../v2-section-nav/V2SectionNav.hook";

interface Params {
  collapsible: boolean;
  controlledCollapsed?: boolean;
  defaultCollapsed: boolean;
  onToggleCollapse?: () => void;
  sectionKey?: string;
}

/**
 * Trạng thái thu gọn của DrawerSection (controlled hoặc tự giữ), cờ cắt thân khi đang chạy hiệu ứng,
 * và ref nhận sự kiện cuộn tới từ thanh mục lục (đang thu gọn thì mở ra).
 */
export function useDrawerSection({
  collapsible,
  controlledCollapsed,
  defaultCollapsed,
  onToggleCollapse,
  sectionKey,
}: Params) {
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed =
    controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;
  // Thân chỉ cắt nội dung khi thu gọn hoặc đang chạy hiệu ứng; mở xong thì để ô thả xuống `absolute` tràn ra ngoài.
  const [settled, setSettled] = useState(!isCollapsed);
  const [prevCollapsed, setPrevCollapsed] = useState(isCollapsed);
  if (prevCollapsed !== isCollapsed) {
    setPrevCollapsed(isCollapsed);
    setSettled(false);
  }
  useEffect(() => {
    if (isCollapsed || settled) return;
    const timer = window.setTimeout(() => setSettled(true), 350);
    return () => window.clearTimeout(timer);
  }, [isCollapsed, settled]);

  const toggle = () => {
    if (!collapsible) return;
    if (onToggleCollapse) onToggleCollapse();
    else setInternalCollapsed((prev) => !prev);
  };
  const rootRef = useV2SectionReveal<HTMLDivElement>(sectionKey, () => {
    if (isCollapsed) toggle();
  });

  return {
    isCollapsed,
    clipBody: isCollapsed || !settled,
    markSettled: () => setSettled(true),
    toggle,
    rootRef,
  };
}
