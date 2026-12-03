import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { V2UserAvatar, getUserAvatarInitials } from "./V2UserAvatar";

describe("V2UserAvatar", () => {
  it("computes initials from full name or email", () => {
    expect(getUserAvatarInitials("Nhân viên test 1")).toBe("N1");
    expect(getUserAvatarInitials(null, "admin@liouni.com")).toBe("AD");
    expect(getUserAvatarInitials("Minh Nguyễn")).toBe("MN");
  });

  it("renders initials with solid primary theme styling", () => {
    const { container } = render(<V2UserAvatar initials="T1" />);
    expect(screen.getByText("T1")).toBeInTheDocument();
    expect(container.firstChild).toHaveClass("bg-primary", "text-primary-fg");
  });

  it("adds ring-2 ring-background when stacked is true", () => {
    const { container } = render(
      <V2UserAvatar name="Khoa Ha" stacked size="xs" />,
    );
    expect(container.firstChild).toHaveClass("ring-2", "ring-background");
  });

  it("renders V2Image when avatarUrl is provided and falls back to initials on error", () => {
    render(
      <V2UserAvatar
        name="Minh Nguyễn"
        avatarUrl="https://example.com/avatar.png"
      />,
    );
    const img = screen.getByTestId("v2-image");
    expect(img).toHaveAttribute("src", "https://example.com/avatar.png");

    fireEvent.error(img);
    expect(screen.getByText("MN")).toBeInTheDocument();
  });
});
