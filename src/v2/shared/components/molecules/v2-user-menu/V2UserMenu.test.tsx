import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2UserMenu } from "./V2UserMenu";
import { V2PopoverAlign, V2PopoverSide } from "./V2UserMenu.type";
import { THEMES, THEME_SECTIONS } from "./V2UserMenu.themes";
import { V2UserMenuDesktopSubPanel } from "./V2UserMenu.theme-lang";
import { V2ThemeGroup } from "@/v2/shared/theme";

(
  globalThis as unknown as { __APP_BUILD_VERSION__: string }
).__APP_BUILD_VERSION__ = "2026-11-06-15-00-00";

vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: vi.fn(() => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  })),
}));

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: vi.fn(() => ({
    logoutAction: vi.fn(),
    employee: { full_name: "Nguyễn Văn A", email: "admin@liouni.com" },
  })),
}));

vi.mock("@/core/config/appStore", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/core/config/appStore")>();
  return {
    ...actual,
    useAppStore: vi.fn(() => ({
      appTheme: actual.AppThemeEnum.CLASSIC_DARK,
      setAppTheme: vi.fn(),
      locale: "vi",
      setLocale: vi.fn(),
    })),
  };
});

describe("V2UserMenu Molecule", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("opens desktop popover, hides profile menu item, and opens profile/settings/company profile when clicked", () => {
    const handleProfile = vi.fn();
    const handleSettings = vi.fn();
    const handleCompanyProfile = vi.fn();
    render(
      <V2UserMenu
        onOpenProfile={handleProfile}
        onOpenSettings={handleSettings}
        onOpenCompanyProfile={handleCompanyProfile}
      >
        <button type="button">Trigger User</button>
      </V2UserMenu>,
    );

    const trigger = screen.getByRole("button", { name: "Trigger User" });
    expect(trigger).toBeInTheDocument();
    fireEvent.click(trigger);

    expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    expect(screen.getByText("admin@liouni.com")).toBeInTheDocument();
    expect(screen.queryByText("Hồ sơ cá nhân")).not.toBeInTheDocument();
    expect(screen.queryByText("Theme")).not.toBeInTheDocument();
    expect(screen.queryByText("Ngôn ngữ")).not.toBeInTheDocument();
    expect(screen.getByText("Hồ sơ công ty")).toBeInTheDocument();
    expect(
      screen
        .getByTestId("v2-user-menu-company-profile-trigger")
        .compareDocumentPosition(
          screen.getByTestId("v2-user-menu-settings-trigger"),
        ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    fireEvent.click(screen.getByTestId("v2-user-menu-settings-trigger"));
    expect(handleSettings).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByTestId("v2-user-menu-company-profile-trigger"));
    expect(handleCompanyProfile).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByTestId("v2-user-menu-profile-trigger"));
    expect(handleProfile).toHaveBeenCalledTimes(1);
  });

  it("supports V2PopoverSide/V2PopoverAlign enums and groups Light/Dark themes with Midnight last", () => {
    expect(THEME_SECTIONS.map((s) => s.group)).toEqual([
      V2ThemeGroup.SYSTEM,
      V2ThemeGroup.LIGHT,
      V2ThemeGroup.DARK,
    ]);
    expect(THEMES[THEMES.length - 1].value).toBe("midnight");

    render(
      <V2UserMenu side={V2PopoverSide.BOTTOM} align={V2PopoverAlign.END}>
        <button type="button">Enum User Trigger</button>
      </V2UserMenu>,
    );
    expect(
      screen.getByRole("button", { name: "Enum User Trigger" }),
    ).toBeInTheDocument();

    const { container } = render(
      <V2UserMenuDesktopSubPanel subMenu="appearance" />,
    );
    expect(container.innerHTML).toContain("h-px w-full");
    expect(container.innerHTML).not.toContain("h-4 w-px");
  });

  it("opens mobile bottom sheet, hides profile menu item, and opens profile/settings when clicked", async () => {
    const { useViewport } = await import("@/v2/shared/hooks/useViewport");
    vi.mocked(useViewport).mockReturnValue({
      isMobile: true,
      isTablet: false,
      isDesktop: false,
      width: 375,
      height: 667,
    });

    const handleProfile = vi.fn();
    const handleSettings = vi.fn();
    const handleCompanyProfile = vi.fn();
    render(
      <V2UserMenu
        onOpenProfile={handleProfile}
        onOpenSettings={handleSettings}
        onOpenCompanyProfile={handleCompanyProfile}
      >
        <div data-testid="mobile-avatar">Avatar</div>
      </V2UserMenu>,
    );

    const trigger = screen.getByTestId("mobile-avatar");
    expect(trigger).toBeInTheDocument();
    fireEvent.click(trigger);

    expect(screen.getByText("Nguyễn Văn A")).toBeInTheDocument();
    expect(screen.getByText("admin@liouni.com")).toBeInTheDocument();
    expect(screen.queryByText("Hồ sơ cá nhân")).not.toBeInTheDocument();
    expect(screen.queryByText("Theme")).not.toBeInTheDocument();
    expect(screen.queryByText("Ngôn ngữ")).not.toBeInTheDocument();
    expect(screen.getByText("Hồ sơ công ty")).toBeInTheDocument();
    expect(
      screen
        .getByTestId("v2-user-menu-company-profile-trigger")
        .compareDocumentPosition(
          screen.getByTestId("v2-user-menu-settings-trigger"),
        ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByText("Đăng xuất")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("v2-user-menu-settings-trigger"));
    expect(handleSettings).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByTestId("v2-user-menu-company-profile-trigger"));
    expect(handleCompanyProfile).toHaveBeenCalledTimes(1);

    fireEvent.click(trigger);
    fireEvent.click(screen.getByTestId("v2-user-menu-profile-trigger"));
    expect(handleProfile).toHaveBeenCalledTimes(1);
  });
});
