import { useCallback, useEffect, useRef, useState } from "react";
import { consumeNextDrawerFromCanvas } from "../utils/v2DrawerStack";

/** Theo dõi trạng thái cuộn cạnh trên/dưới của drawer; tự tắt khi mở từ Canvas */
export function useDrawerScrollShadow(
  open: boolean,
  disableScrollShadow?: boolean,
) {
  const [openedFromCanvas, setOpenedFromCanvas] = useState(false);
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setOpenedFromCanvas(consumeNextDrawerFromCanvas());
    } else if (!open) {
      setOpenedFromCanvas(false);
    }
    wasOpenRef.current = open;
  }, [open]);

  const disabled = Boolean(disableScrollShadow || openedFromCanvas);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isScrolledTop, setIsScrolledTop] = useState(false);
  const [isScrolledBottom, setIsScrolledBottom] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || disabled) {
      setIsScrolledTop(false);
      setIsScrolledBottom(false);
      return;
    }
    setIsScrolledTop(el.scrollTop > 8);
    setIsScrolledBottom(el.scrollHeight - el.scrollTop - el.clientHeight > 8);
  }, [disabled]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || !open) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    return () => el.removeEventListener("scroll", checkScroll);
  }, [open, checkScroll]);

  return { scrollContainerRef, isScrolledTop, isScrolledBottom, checkScroll };
}
