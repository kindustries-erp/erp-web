import * as React from "react";
import {
  findV2ScrollParent,
  pickV2ActiveSection,
  revealV2Section,
  v2SectionScrollDistance,
  v2SectionSelector,
  V2_SECTION_REVEAL_EVENT,
} from "./v2SectionNav.helper";
import { createV2SectionLock, type V2SectionLock } from "./v2SectionNav.lock";

/**
 * Trạng thái thanh mục lục: mục đang xem (theo vị trí cuộn) và hàm cuộn tới nhóm.
 * Tìm nhóm trong vùng cuộn gần nhất của thanh, nên nhiều drawer chồng nhau không lẫn.
 */
export function useV2SectionNav(
  keys: string[],
  scrollRootRef?: React.RefObject<HTMLElement | null>,
) {
  const navRef = React.useRef<HTMLElement>(null);
  const [active, setActive] = React.useState<string | null>(keys[0] ?? null);
  const keysId = keys.join("|");
  const lockRef = React.useRef<V2SectionLock | null>(null);

  React.useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const root = scrollRootRef?.current ?? findV2ScrollParent(nav);
    const target: HTMLElement | Window = root ?? window;
    const lock = createV2SectionLock(target, nav);
    lockRef.current = lock;
    let frame = 0;
    const update = () => {
      frame = 0;
      // Đang cuộn mượt tới mục vừa bấm: giữ nguyên mục đó, không dò lại.
      if (lock.current()) return;
      const scope = root ?? document;
      // Thanh nằm ngoài vùng cuộn (header, có hàng tab ở giữa) thì lấy đỉnh vùng cuộn làm vạch.
      const line =
        Math.max(
          nav.getBoundingClientRect().bottom,
          root?.getBoundingClientRect().top ?? 0,
        ) + 8;
      const tops = keysId
        .split("|")
        .filter(Boolean)
        .map((key) => {
          const el = scope.querySelector(v2SectionSelector(key));
          return el ? { key, top: el.getBoundingClientRect().top } : null;
        })
        .filter((t): t is { key: string; top: number } => !!t);
      // Cuộn chạm đáy: nhóm cuối có thể quá ngắn để qua vạch, vẫn tính là đang xem.
      const atBottom =
        !!root &&
        root.scrollTop > 0 &&
        root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
      const next = atBottom
        ? (tops[tops.length - 1]?.key ?? null)
        : pickV2ActiveSection(tops, line);
      if (next) setActive(next);
    };
    const onScroll = () => {
      lock.onScroll();
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      lock.dispose();
      lockRef.current = null;
    };
  }, [keysId]);

  const jump = React.useCallback(
    (key: string) => {
      const root = scrollRootRef?.current ?? findV2ScrollParent(navRef.current);
      const scope = root ?? document;
      const target = scope.querySelector(v2SectionSelector(key));
      // Đo trước khi cuộn: còn phải cuộn thì khóa tới khi cuộn dừng, không mở theo mốc chờ ban đầu.
      const expectScroll =
        !!target && v2SectionScrollDistance(target, root) > 2;
      if (!revealV2Section(key, scope)) return;
      lockRef.current?.lock(key, expectScroll);
      setActive(key);
    },
    [scrollRootRef],
  );

  return { navRef, active, jump };
}

/**
 * Gắn vào phần tử nhóm: nhận sự kiện cuộn tới từ `V2SectionNav`/`revealV2Section` thì gọi `onReveal`
 * (ví dụ mở nhóm đang thu gọn). Không có `sectionKey` thì không lắng nghe.
 */
export function useV2SectionReveal<T extends HTMLElement>(
  sectionKey: string | undefined,
  onReveal: () => void,
) {
  const ref = React.useRef<T>(null);
  const latest = React.useRef(onReveal);
  React.useLayoutEffect(() => {
    latest.current = onReveal;
  });
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !sectionKey) return;
    const handler = () => latest.current();
    el.addEventListener(V2_SECTION_REVEAL_EVENT, handler);
    return () => el.removeEventListener(V2_SECTION_REVEAL_EVENT, handler);
  }, [sectionKey]);
  return ref;
}
