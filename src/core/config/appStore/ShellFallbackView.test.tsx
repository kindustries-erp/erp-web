import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { ShellFallbackView } from "./ShellFallbackView";

const view = (profileLoaded: boolean) =>
  render(
    <ShellFallbackView profileLoaded={profileLoaded} loader={<p>loading</p>} />,
  );

describe("ShellFallbackView", () => {
  beforeEach(() => useAuthStore.getState().clearAuth());
  afterEach(() => window.history.replaceState(null, "", "/"));

  it("ở / khi chưa có hồ sơ thì loader, không có 404", () => {
    view(false);
    expect(screen.getByText("loading")).toBeInTheDocument();
    expect(screen.queryByText("404")).not.toBeInTheDocument();
  });

  it("ở / khi hồ sơ không có quyền nào thì 403", () => {
    view(true);
    expect(screen.getByText("403")).toBeInTheDocument();
  });

  it("URL lạ thì 404", () => {
    window.history.replaceState(null, "", "/khong-ton-tai");
    view(true);
    expect(screen.getByText("404")).toBeInTheDocument();
  });
});
