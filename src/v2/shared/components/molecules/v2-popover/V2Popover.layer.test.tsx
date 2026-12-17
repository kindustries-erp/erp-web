import * as React from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { V2DrawerLayerProvider } from "@/v2/shared/context/V2DrawerLayerContext";
import * as viewport from "@/v2/shared/hooks/useViewport";
import { V2Popover } from "./V2Popover";

const open = (layer: number, isMobile: boolean) => {
  vi.spyOn(viewport, "useViewport").mockReturnValue({
    width: isMobile ? 375 : 1280,
    height: 800,
    isMobile,
    isTablet: false,
    isDesktop: !isMobile,
  });
  render(
    <V2DrawerLayerProvider zIndex={layer}>
      <V2Popover
        open
        onOpenChange={vi.fn()}
        title="Danh sách"
        content={<div>Lựa chọn</div>}
        trigger={<button type="button">Mở</button>}
      />
    </V2DrawerLayerProvider>,
  );
  return screen.getByRole("dialog").style.zIndex;
};

describe("V2Popover trong drawer", () => {
  afterEach(() => vi.restoreAllMocks());

  it("drawer toàn màn hình thì popover nổi trên drawer", () => {
    expect(open(660, false)).toBe("661");
  });

  it("drawer thường thì giữ lớp mặc định của popover", () => {
    expect(open(50, false)).toBe("");
  });

  it("mobile: drawer xếp chồng thì hộp chọn nổi trên drawer", () => {
    expect(open(60, true)).toBe("61");
  });
});
