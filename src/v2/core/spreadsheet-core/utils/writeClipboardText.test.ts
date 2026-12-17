import { afterEach, describe, expect, it, vi } from "vitest";
import { writeClipboardText } from "./writeClipboardText";

describe("writeClipboardText", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("secure context dùng navigator.clipboard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("isSecureContext", true);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    await expect(writeClipboardText("a\tb")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("a\tb");
  });

  it("origin http (không secure) dùng execCommand + listener copy để đặt nội dung", async () => {
    vi.stubGlobal("isSecureContext", false);
    const setData = vi.fn();
    const exec = vi.fn(() => {
      const evt = new Event("copy", { cancelable: true }) as ClipboardEvent;
      Object.defineProperty(evt, "clipboardData", { value: { setData } });
      document.dispatchEvent(evt);
      return true;
    });
    Object.defineProperty(document, "execCommand", {
      value: exec,
      configurable: true,
    });
    await expect(writeClipboardText("x")).resolves.toBe(true);
    expect(exec).toHaveBeenCalledWith("copy");
    expect(setData).toHaveBeenCalledWith("text/plain", "x");
  });
});
