import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createV2SectionLock,
  V2_SECTION_LOCK_IDLE_MS,
  V2_SECTION_LOCK_MAX_MS,
  V2_SECTION_LOCK_START_MS,
} from "./v2SectionNav.lock";

describe("createV2SectionLock", () => {
  let root: HTMLDivElement;
  let nav: HTMLDivElement;
  beforeEach(() => {
    vi.useFakeTimers();
    root = document.createElement("div");
    nav = document.createElement("div");
    root.appendChild(nav);
    document.body.appendChild(root);
  });
  afterEach(() => {
    vi.useRealTimers();
    root.remove();
  });

  it("giữ khóa khi đang cuộn, mở khi cuộn dừng đủ lâu", () => {
    const lock = createV2SectionLock(root, nav);
    lock.lock("note");
    for (let i = 0; i < 5; i++) {
      vi.advanceTimersByTime(V2_SECTION_LOCK_IDLE_MS - 20);
      lock.onScroll();
      expect(lock.current()).toBe("note");
    }
    vi.advanceTimersByTime(V2_SECTION_LOCK_IDLE_MS);
    expect(lock.current()).toBeNull();
    lock.dispose();
  });

  it("không có cuộn nào thì mở khóa sau mốc chờ ban đầu", () => {
    const lock = createV2SectionLock(root, nav);
    lock.lock("note");
    vi.advanceTimersByTime(V2_SECTION_LOCK_START_MS - 1);
    expect(lock.current()).toBe("note");
    vi.advanceTimersByTime(1);
    expect(lock.current()).toBeNull();
  });

  it("cuộn không dứt vẫn mở khóa ở mốc tối đa", () => {
    const lock = createV2SectionLock(root, nav);
    lock.lock("note");
    for (let t = 0; t < V2_SECTION_LOCK_MAX_MS; t += 50) {
      lock.onScroll();
      vi.advanceTimersByTime(50);
    }
    expect(lock.current()).toBeNull();
  });

  it("scrollend, bánh xe, chạm mở khóa ngay; phím trong thanh mục lục thì không", () => {
    const lock = createV2SectionLock(root, nav);
    for (const type of ["scrollend", "wheel", "touchstart"]) {
      lock.lock("note");
      root.dispatchEvent(new Event(type));
      expect(lock.current()).toBeNull();
    }
    lock.lock("note");
    nav.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true }));
    expect(lock.current()).toBe("note");
    root.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true }));
    expect(lock.current()).toBeNull();
  });

  it("dispose gỡ lắng nghe", () => {
    const lock = createV2SectionLock(root, nav);
    const spy = vi.spyOn(root, "removeEventListener");
    lock.dispose();
    expect(spy).toHaveBeenCalledTimes(4);
  });
});

describe("createV2SectionLock: còn phải cuộn (expectScroll)", () => {
  let root: HTMLDivElement;
  beforeEach(() => {
    vi.useFakeTimers();
    root = document.createElement("div");
    document.body.appendChild(root);
  });
  afterEach(() => {
    vi.useRealTimers();
    root.remove();
  });

  it("cuộn mượt bắt đầu muộn: không mở khóa ở mốc chờ ban đầu", () => {
    const lock = createV2SectionLock(root, null);
    lock.lock("note", true);
    vi.advanceTimersByTime(V2_SECTION_LOCK_START_MS + 300);
    expect(lock.current()).toBe("note");
    lock.onScroll();
    vi.advanceTimersByTime(V2_SECTION_LOCK_IDLE_MS);
    expect(lock.current()).toBeNull();
    lock.dispose();
  });

  it("không có cuộn nào vẫn mở khóa ở mốc tối đa", () => {
    const lock = createV2SectionLock(root, null);
    lock.lock("note", true);
    vi.advanceTimersByTime(V2_SECTION_LOCK_MAX_MS - 1);
    expect(lock.current()).toBe("note");
    vi.advanceTimersByTime(1);
    expect(lock.current()).toBeNull();
    lock.dispose();
  });
});
