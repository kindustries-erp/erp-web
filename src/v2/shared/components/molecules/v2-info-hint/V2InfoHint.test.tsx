import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as useViewportModule from "@/v2/shared/hooks/useViewport";
import { V2InfoHint } from "./V2InfoHint";

const viewport = (isMobile: boolean) =>
  vi.spyOn(useViewportModule, "useViewport").mockReturnValue({
    width: isMobile ? 390 : 1280,
    height: 800,
    isMobile,
    isTablet: false,
    isDesktop: !isMobile,
  });

describe("V2InfoHint", () => {
  afterEach(() => vi.restoreAllMocks());

  it("desktop: focus vào icon thì hiện tooltip mô tả", async () => {
    viewport(false);
    render(<V2InfoHint ariaLabel="Mô tả" content="Chưa phát sinh tiền" />);
    const button = screen.getByRole("button", { name: "Mô tả" });
    fireEvent.focus(button);
    await waitFor(() =>
      expect(screen.getByRole("tooltip")).toHaveTextContent(
        "Chưa phát sinh tiền",
      ),
    );
  });

  it("mobile: chạm vào icon thì hiện popover mô tả", async () => {
    viewport(true);
    render(<V2InfoHint ariaLabel="Mô tả" content="Chưa phát sinh tiền" />);
    expect(screen.queryByText("Chưa phát sinh tiền")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Mô tả" }));
    expect(await screen.findByText("Chưa phát sinh tiền")).toBeInTheDocument();
  });

  it("nút icon không submit form", () => {
    viewport(false);
    render(<V2InfoHint ariaLabel="Mô tả" content="x" />);
    expect(screen.getByRole("button", { name: "Mô tả" })).toHaveAttribute(
      "type",
      "button",
    );
  });
});
