import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { Badge } from "./badge";

describe("V2 Badge Primitive", () => {
  it("renders with default variant classes", () => {
    render(<Badge>Mặc định</Badge>);
    const badge = screen.getByText("Mặc định");
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass("bg-primary");
    expect(badge).toHaveClass("text-primary-foreground");
  });

  it("renders secondary variant", () => {
    render(<Badge variant="secondary">Thứ cấp</Badge>);
    const badge = screen.getByText("Thứ cấp");
    expect(badge).toHaveClass("bg-secondary");
    expect(badge).toHaveClass("text-secondary-foreground");
  });

  it("renders success variant with success tone of the theme", () => {
    render(<Badge variant="success">Hoàn tất</Badge>);
    const badge = screen.getByText("Hoàn tất");
    expect(badge.className).toContain("var(--approve-fg)");
    expect(badge.className).not.toMatch(/emerald-/);
  });

  it("renders warning variant with warning tone of the theme", () => {
    render(<Badge variant="warning">Cảnh báo</Badge>);
    const badge = screen.getByText("Cảnh báo");
    expect(badge.className).toContain("var(--warn-fg)");
    expect(badge.className).not.toMatch(/amber-/);
  });

  it("applies custom className correctly", () => {
    render(<Badge className="custom-badge-class">Tùy biến</Badge>);
    const badge = screen.getByText("Tùy biến");
    expect(badge).toHaveClass("custom-badge-class");
  });

  it("bo góc rounded-md như button; size xs giữ góc 4px", () => {
    render(<Badge>Trạng thái</Badge>);
    const badge = screen.getByText("Trạng thái");
    expect(badge).toHaveClass("rounded-md");
    expect(badge).not.toHaveClass("rounded-full");
    render(<Badge size="xs">Nhỏ</Badge>);
    expect(screen.getByText("Nhỏ")).toHaveClass("rounded-[4px]");
  });

  it("vẫn cho ghi đè bo tròn với bong bóng đếm số", () => {
    render(<Badge className="rounded-full">3</Badge>);
    expect(screen.getByText("3")).toHaveClass("rounded-full");
    expect(screen.getByText("3")).not.toHaveClass("rounded-md");
  });
});
