// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2ShellNotificationNode } from "./V2ShellNotificationNode";

vi.mock("@/v2/shared/components", () => ({
  V2NotificationPopover: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  V2Button: ({
    children,
    "aria-label": ariaLabel,
  }: {
    children: React.ReactNode;
    "aria-label"?: string;
  }) => <button aria-label={ariaLabel}>{children}</button>,
}));

describe("V2ShellNotificationNode", () => {
  it("hiện chấm đỏ khi có thông báo chưa đọc", () => {
    const { container } = render(
      <V2ShellNotificationNode
        notifications={[]}
        unreadCount={3}
        onNotificationClick={vi.fn()}
      />,
    );

    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(container.querySelector(".v2-notif-dot")).not.toBeNull();
  });

  it("không hiện chấm khi không có thông báo chưa đọc", () => {
    const { container } = render(
      <V2ShellNotificationNode
        notifications={[]}
        unreadCount={0}
        onNotificationClick={vi.fn()}
      />,
    );

    expect(container.querySelector(".v2-notif-dot")).toBeNull();
  });
});
