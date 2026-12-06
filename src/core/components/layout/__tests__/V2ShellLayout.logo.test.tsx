// @vitest-environment jsdom
import type * as React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAppStore } from "@/core/config/appStore";
import { V2NavigationActionProvider } from "@/v2/shared/context/V2NavigationActionContext";
import { V2ShellLayout } from "../V2ShellLayout";

(
  globalThis as unknown as { __APP_BUILD_VERSION__: string }
).__APP_BUILD_VERSION__ = "2026-11-06-15-00-00";

vi.mock("@/v2/app/layouts/v2-app-layout", () => ({
  V2AppLayout: ({
    onClickLogo,
    userMenuNode,
  }: {
    onClickLogo?: () => void;
    userMenuNode?:
      | React.ReactNode
      | ((opts: { collapsed?: boolean }) => React.ReactNode);
  }) => (
    <div>
      <button type="button" data-testid="shell-logo-btn" onClick={onClickLogo}>
        Logo
      </button>
      <div data-testid="shell-user-menu">
        {typeof userMenuNode === "function"
          ? userMenuNode({ collapsed: false })
          : userMenuNode}
      </div>
    </div>
  ),
}));
vi.mock("@/v2/app/layouts/v2-app-layout/navigation", () => ({
  useV2ShellNavSections: () => [],
}));
vi.mock("@/v2/modules/company-profile-management", () => ({
  ErpCompanyProfileDrawer: ({ open }: { open: boolean }) => (
    <div data-testid="company-profile-drawer" data-open={String(open)} />
  ),
  resolveCompanyLogoUrl: () => undefined,
  useV2CompanyProfile: () => ({ data: undefined }),
}));
vi.mock("@/v2/modules/auth", () => ({
  V2UserProfileDrawer: () => null,
  V2UserSettingsDrawer: () => null,
}));
vi.mock("../adapters/useV2AdaptedTabs", () => ({
  useV2AdaptedTabs: () => ({ tabs: [] }),
}));
vi.mock("../hooks/useEnsureValidCurrentBranch", () => ({
  useEnsureValidCurrentBranch: () => {},
}));
vi.mock("../hooks/useFaviconEffect", () => ({ useFaviconEffect: () => {} }));
vi.mock("@/core/api/notifications", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notificationsApi: { findInbox: vi.fn().mockResolvedValue({ items: [] }) },
}));
vi.mock("@/v2/shared/components", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  V2UniversalSearchModal: () => null,
}));

describe("V2ShellLayout logo & company profile", () => {
  beforeEach(() => {
    useAppStore.getState().setCompanyProfileOpen(false);
  });

  it("gọi onGoHome khi click logo và mở ErpCompanyProfileDrawer từ user popover", () => {
    const onGoHome = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <V2NavigationActionProvider onGoHome={onGoHome}>
          <V2ShellLayout>nội dung</V2ShellLayout>
        </V2NavigationActionProvider>
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByTestId("shell-logo-btn"));
    expect(onGoHome).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("company-profile-drawer")).toHaveAttribute(
      "data-open",
      "false",
    );

    fireEvent.click(screen.getByTestId("shell-user-menu").firstElementChild!);
    fireEvent.click(screen.getByTestId("v2-user-menu-company-profile-trigger"));
    expect(screen.getByTestId("company-profile-drawer")).toHaveAttribute(
      "data-open",
      "true",
    );
  });
});
