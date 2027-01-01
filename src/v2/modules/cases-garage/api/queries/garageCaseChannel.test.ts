import { afterEach, describe, expect, it, vi } from "vitest";
import {
  announceCaseDataChanged,
  listenCaseDataChanged,
} from "./garageCaseChannel";

const open = new Set<FakeChannel>();
class FakeChannel {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  constructor() {
    open.add(this);
  }
  postMessage(data: unknown) {
    for (const c of open) if (c !== this) c.onmessage?.({ data });
  }
  close() {
    open.delete(this);
  }
}

describe("garageCaseChannel", () => {
  afterEach(() => {
    open.clear();
    vi.unstubAllGlobals();
  });

  it("tab khác nhận được tin, tab vừa đổi thì không, ngừng nghe là thôi", () => {
    vi.stubGlobal("BroadcastChannel", FakeChannel);
    const [own, other] = [vi.fn(), vi.fn()];
    listenCaseDataChanged(own);
    const stop = listenCaseDataChanged(other, "tab-khac");
    announceCaseDataChanged();
    expect(own).not.toHaveBeenCalled();
    expect(other).toHaveBeenCalledTimes(1);
    stop();
    announceCaseDataChanged();
    expect(other).toHaveBeenCalledTimes(1);
  });

  it("trình duyệt không hỗ trợ thì bỏ qua", () => {
    vi.stubGlobal("BroadcastChannel", undefined);
    expect(() => {
      announceCaseDataChanged();
      listenCaseDataChanged(vi.fn())();
    }).not.toThrow();
  });
});
