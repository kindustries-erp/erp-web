/** Số lớp đang khóa từng phần tử: hộp thoại chồng nhau không gỡ nhầm khóa của nhau. */
const locks = new WeakMap<Element, number>();

/**
 * Gắn `inert` lên mọi phần tử trong body, trừ `keep` và phần tử cha của chúng. Trả về hàm gỡ.
 * Không dùng `inertOthers` của thư viện aria-hidden: nó chung bộ đếm với `hideOthers`
 * (Radix cũng gọi), nên một trong hai thuộc tính sẽ kẹt lại sau khi đóng.
 */
export function inertOthers(keep: Element[]): () => void {
  const kept = new Set(keep);
  const ancestors = new Set<Element>();
  for (const el of keep) {
    for (let p = el.parentElement; p; p = p.parentElement) ancestors.add(p);
  }

  const locked: Element[] = [];
  const walk = (parent: Element) => {
    for (const el of Array.from(parent.children)) {
      if (kept.has(el) || el.tagName === "SCRIPT") continue;
      if (ancestors.has(el)) {
        walk(el);
        continue;
      }
      const count = locks.get(el) ?? 0;
      // Phần tử tự có inert từ trước (ví dụ mục đang thu gọn) thì để nguyên
      if (count === 0 && el.hasAttribute("inert")) continue;
      locks.set(el, count + 1);
      el.setAttribute("inert", "");
      locked.push(el);
    }
  };
  walk(document.body);

  return () => {
    for (const el of locked.splice(0)) {
      const count = (locks.get(el) ?? 1) - 1;
      locks.set(el, count);
      if (count === 0) el.removeAttribute("inert");
    }
  };
}
