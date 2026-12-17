import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { V2AlertBanner } from "./V2AlertBanner";
import { V2AlertBannerTone } from "./V2AlertBanner.type";

describe("V2AlertBanner", () => {
  it("mặc định là banner lỗi role=alert", () => {
    render(<V2AlertBanner>Lỗi</V2AlertBanner>);
    expect(screen.getByRole("alert").className).toContain("bg-destructive/10");
  });

  it("tone warning dùng role=status và token warning", () => {
    render(
      <V2AlertBanner tone={V2AlertBannerTone.WARNING}>Chưa lưu</V2AlertBanner>,
    );
    const el = screen.getByRole("status");
    expect(el.className).toContain("bg-warning-bg");
    expect(el).toHaveTextContent("Chưa lưu");
  });
});
