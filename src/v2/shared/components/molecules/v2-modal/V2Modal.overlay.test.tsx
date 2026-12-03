import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { V2Modal } from "./V2Modal";

const viewport = (isMobile: boolean) =>
  vi.spyOn(viewportHook, "useViewport").mockReturnValue({
    width: isMobile ? 390 : 1200,
    height: 800,
    isMobile,
    isTablet: false,
    isDesktop: !isMobile,
  });

describe("V2Modal overlayClassName", () => {
  it.each([false, true])("gắn class vào lớp phủ (mobile=%s)", (isMobile) => {
    viewport(isMobile);
    render(
      <V2Modal open onOpenChange={vi.fn()} title="T" overlayClassName="z-[699]">
        body
      </V2Modal>,
    );
    expect(document.querySelector(".z-\\[699\\]")).not.toBeNull();
  });
});
