import { describe, expect, it } from "vitest";
import { v2SectionScrollDistance } from "./v2SectionNav.helper";

/** Vùng cuộn giả: đỉnh `rootTop`, cao `client`, nội dung `content`, đang ở `scrollTop`. */
const setup = (o: {
  rootTop: number;
  targetTop: number;
  scrollTop: number;
  client: number;
  content: number;
}) => {
  const root = document.createElement("div");
  const target = document.createElement("div");
  root.getBoundingClientRect = () => ({ top: o.rootTop }) as DOMRect;
  target.getBoundingClientRect = () => ({ top: o.targetTop }) as DOMRect;
  Object.defineProperties(root, {
    scrollTop: { value: o.scrollTop },
    clientHeight: { value: o.client },
    scrollHeight: { value: o.content },
  });
  return { root, target };
};

describe("v2SectionScrollDistance", () => {
  it("nhóm cuối: chỉ còn cuộn được tới đáy", () => {
    // Nhóm cách đỉnh 1094px nhưng chỉ còn 416px để cuộn.
    const { root, target } = setup({
      rootTop: 56,
      targetTop: 1150,
      scrollTop: 0,
      client: 883,
      content: 1299,
    });
    expect(v2SectionScrollDistance(target, root)).toBe(416);
  });

  it("nhóm đã ở đỉnh hoặc đã chạm đáy: 0", () => {
    const atTop = setup({
      rootTop: 56,
      targetTop: 56,
      scrollTop: 100,
      client: 500,
      content: 1000,
    });
    expect(v2SectionScrollDistance(atTop.target, atTop.root)).toBe(0);
    const atBottom = setup({
      rootTop: 56,
      targetTop: 700,
      scrollTop: 500,
      client: 500,
      content: 1000,
    });
    expect(v2SectionScrollDistance(atBottom.target, atBottom.root)).toBe(0);
  });

  it("cuộn ngược lên: giới hạn bởi scrollTop", () => {
    const { root, target } = setup({
      rootTop: 56,
      targetTop: -300,
      scrollTop: 200,
      client: 500,
      content: 1000,
    });
    expect(v2SectionScrollDistance(target, root)).toBe(200);
  });
});
