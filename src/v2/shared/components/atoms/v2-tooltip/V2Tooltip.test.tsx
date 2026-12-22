import { describe, it, expect, vi, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import React from "react";
import { TooltipProvider } from "@/v2/shared/ui/tooltip";
import { V2Tooltip, AppTooltip } from "./V2Tooltip";
import { findEllipsizedText } from "./useEllipsisTooltip";
import * as useViewportModule from "@/v2/shared/hooks/useViewport";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("V2Tooltip Atom", () => {
  it("renders trigger element properly", () => {
    render(
      <V2Tooltip content="Gợi ý thao tác">
        <button type="button">Nút thử nghiệm</button>
      </V2Tooltip>,
    );

    expect(screen.getByText("Nút thử nghiệm")).toBeInTheDocument();
  });

  it("displays tooltip content on focus on desktop", async () => {
    vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });

    render(
      <V2Tooltip content="Nội dung tooltip hữu ích" delayDuration={0}>
        <button type="button">Di chuột vào tôi</button>
      </V2Tooltip>,
    );

    const trigger = screen.getByText("Di chuột vào tôi");
    fireEvent.focus(trigger);

    await waitFor(() => {
      const tooltip = screen.getByRole("tooltip");
      expect(tooltip).toBeInTheDocument();
      expect(tooltip).toHaveTextContent("Nội dung tooltip hữu ích");
    });
  });

  it("bypasses tooltip and renders only children when disabled is true", () => {
    render(
      <V2Tooltip content="Tooltip không được hiện" disabled>
        <button type="button">Nút bị tắt tooltip</button>
      </V2Tooltip>,
    );

    const trigger = screen.getByText("Nút bị tắt tooltip");
    fireEvent.focus(trigger);

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("bypasses tooltip and renders only children when isMobile is true", () => {
    vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
      width: 375,
      height: 667,
      isMobile: true,
      isTablet: false,
      isDesktop: false,
    });

    render(
      <V2Tooltip content="Tooltip ẩn trên mobile">
        <button type="button">Nút trên điện thoại</button>
      </V2Tooltip>,
    );

    const trigger = screen.getByText("Nút trên điện thoại");
    fireEvent.focus(trigger);

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("exports AppTooltip as alias of V2Tooltip", () => {
    expect(AppTooltip).toBe(V2Tooltip);
  });

  it("renders AppTooltip with theme-aware tooltip surface tokens", async () => {
    vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });

    render(
      <AppTooltip content="Tooltip theo theme" delayDuration={0}>
        <button type="button">Nút theo theme</button>
      </AppTooltip>,
    );

    fireEvent.focus(screen.getByText("Nút theo theme"));

    await waitFor(() => {
      const contentEl = screen
        .getByRole("tooltip")
        .closest("[data-side]") as HTMLElement | null;
      expect(contentEl?.className).toContain("bg-[var(--tooltip-bg,#ffffff)]");
      expect(contentEl?.className).toContain(
        "text-[var(--tooltip-fg,#0f172a)]",
      );
      expect(contentEl?.className).toContain(
        "max-w-[min(360px,calc(100vw-24px))]",
      );
      expect(contentEl?.className).toContain("whitespace-normal");
      expect(contentEl?.className).toContain("break-words");
      expect(contentEl?.className).toContain("[overflow-wrap:anywhere]");
    });
  });

  it("respects per-tooltip delayDuration even inside TooltipProvider", () => {
    vi.useFakeTimers();
    vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
      width: 1280,
      height: 800,
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    });

    render(
      <TooltipProvider delayDuration={0} skipDelayDuration={0}>
        <V2Tooltip content="Tooltip có delay riêng" delayDuration={350}>
          <button type="button">Hover tôi</button>
        </V2Tooltip>
      </TooltipProvider>,
    );

    const trigger = screen.getByText("Hover tôi");
    fireEvent.pointerMove(trigger);

    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "Tooltip có delay riêng",
    );
  });

  describe("findEllipsizedText", () => {
    it("trả về null khi không bị cắt ellipsis và trả text khi scrollWidth > clientWidth", () => {
      const container = document.createElement("div");
      const span = document.createElement("span");
      span.className = "truncate";
      span.textContent = "Nội dung rất dài bị cắt";
      Object.defineProperty(span, "scrollWidth", {
        value: 100,
        configurable: true,
      });
      Object.defineProperty(span, "clientWidth", {
        value: 100,
        configurable: true,
      });
      container.appendChild(span);
      expect(findEllipsizedText(container)).toBeNull();

      Object.defineProperty(span, "scrollWidth", {
        value: 180,
        configurable: true,
      });
      expect(findEllipsizedText(container)).toBe("Nội dung rất dài bị cắt");
    });

    it("bỏ qua phần tử thuộc [data-ellipsis-tooltip='true'] khi ignoreNested=true", () => {
      const container = document.createElement("div");
      const nested = document.createElement("div");
      nested.setAttribute("data-ellipsis-tooltip", "true");
      const span = document.createElement("span");
      span.className = "truncate";
      span.textContent = "Đã có tooltip riêng";
      Object.defineProperty(span, "scrollWidth", {
        value: 200,
        configurable: true,
      });
      Object.defineProperty(span, "clientWidth", {
        value: 80,
        configurable: true,
      });
      nested.appendChild(span);
      container.appendChild(nested);

      expect(findEllipsizedText(container, true)).toBeNull();
      expect(findEllipsizedText(container, false)).toBe("Đã có tooltip riêng");
    });
  });
});
