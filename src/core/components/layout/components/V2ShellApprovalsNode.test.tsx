// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2ShellApprovalsNode } from "./V2ShellApprovalsNode";

vi.mock("@/v2/shared/components", () => ({
  V2Button: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

describe("V2ShellApprovalsNode", () => {
  it("hiện số chứng từ đang chờ và điều hướng trong shell khi bấm", () => {
    const onOpen = vi.fn();
    render(
      <V2ShellApprovalsNode count={5} href="/approvals" onOpen={onOpen} />,
    );

    const link = screen.getByTestId("shell-approvals");
    expect(link.getAttribute("href")).toBe("/approvals");
    expect(link.getAttribute("aria-label")).toBe("Chờ duyệt: 5");
    expect(screen.getByTestId("shell-approvals-count").textContent).toBe("5");

    fireEvent.click(link);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("không có gì chờ thì không hiện số", () => {
    render(
      <V2ShellApprovalsNode count={0} href="/approvals" onOpen={vi.fn()} />,
    );
    expect(screen.queryByTestId("shell-approvals-count")).toBeNull();
    expect(
      screen.getByTestId("shell-approvals").getAttribute("aria-label"),
    ).toBe("Chờ duyệt");
  });

  it("trên 99 thì hiện 99+", () => {
    render(
      <V2ShellApprovalsNode count={164} href="/approvals" onOpen={vi.fn()} />,
    );
    expect(screen.getByTestId("shell-approvals-count").textContent).toBe("99+");
  });

  it("Ctrl + bấm để trình duyệt mở tab mới, không điều hướng trong shell", () => {
    const onOpen = vi.fn();
    render(
      <V2ShellApprovalsNode count={1} href="/approvals" onOpen={onOpen} />,
    );
    fireEvent.click(screen.getByTestId("shell-approvals"), { ctrlKey: true });
    expect(onOpen).not.toHaveBeenCalled();
  });
});
