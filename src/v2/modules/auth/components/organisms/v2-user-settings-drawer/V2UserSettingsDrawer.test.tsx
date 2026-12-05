import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { AppThemeEnum, useAppStore } from "@/core/config/appStore";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2LoadingVariant } from "@/v2/shared/components";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import {
  DEFAULT_V2_UI_SETTINGS,
  useV2UiSettingsStore,
} from "@/v2/shared/stores/useV2UiSettingsStore";
import { V2FontSizePreset } from "@/v2/shared/theme";
import { V2UserSettingsDrawer } from "./V2UserSettingsDrawer";

vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
    width: 1280,
    height: 800,
  }),
}));

vi.mock("@/v2/shared/api/userPreferencesApi", () => ({
  patchV2UserPreferences: vi.fn().mockResolvedValue({}),
}));

describe("V2UserSettingsDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useV2UiSettingsStore.setState({ ...DEFAULT_V2_UI_SETTINGS });
    useAppStore.setState({
      appTheme: AppThemeEnum.SYSTEM,
      locale: "vi",
    });
    useV2LocaleStore.setState({ locale: "vi" });
    useAuthStore.setState({ accessToken: null });
    document.documentElement.style.removeProperty("--app-font-scale");
  });

  it("renders 2 drawer tabs (Chung, Hiển thị) with live preview on right", () => {
    render(<V2UserSettingsDrawer open onClose={vi.fn()} />);

    expect(screen.getByText("Cài đặt hệ thống cá nhân")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Chung" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Hiển thị" })).toBeInTheDocument();

    expect(
      screen.getByText("Ngôn ngữ, Giao diện & Múi giờ"),
    ).toBeInTheDocument();
    expect(screen.getByText("Thanh tab điều hướng")).toBeInTheDocument();
    expect(screen.getByText("Múi giờ hiển thị")).toBeInTheDocument();
    expect(
      screen.getByText("Trạng thái tải toàn ứng dụng"),
    ).toBeInTheDocument();
    expect(screen.getByText("Xem trước trực tiếp")).toBeInTheDocument();
    expect(screen.getAllByTestId("drawer-section-body")).toHaveLength(4);
  });

  it("updates language, theme (with group labels) via comboboxes and tab bar switch", () => {
    render(<V2UserSettingsDrawer open onClose={vi.fn()} />);

    const langWrap = screen.getByTestId("settings-language-combobox");
    fireEvent.click(within(langWrap).getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: /English/ }));
    expect(useAppStore.getState().locale).toBe("en");
    expect(useV2LocaleStore.getState().locale).toBe("en");

    const themeWrap = screen.getByTestId("settings-theme-combobox");
    fireEvent.click(within(themeWrap).getByRole("combobox"));
    expect(screen.getByText("Light")).toBeInTheDocument();
    expect(screen.getByText("Dark")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: /Dark Google/ }));
    expect(useAppStore.getState().appTheme).toBe(AppThemeEnum.GOOGLE_DARK);

    fireEvent.click(screen.getByTestId("settings-tab-bar-switch"));
    expect(useV2UiSettingsStore.getState().showTabBar).toBe(true);
  });

  it("updates font size and primary/secondary colors inside Hiển thị tab", () => {
    document.documentElement.classList.remove("dark");
    render(<V2UserSettingsDrawer open onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole("tab", { name: "Hiển thị" }));
    expect(screen.getByText("Cỡ chữ toàn ứng dụng")).toBeInTheDocument();
    expect(
      screen.getByText("Màu sắc giao diện (Light / Dark)"),
    ).toBeInTheDocument();

    const slider = screen.getByTestId("settings-font-size-slider");
    fireEvent.keyDown(slider, { key: "Home" });
    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.XS);
    expect(document.documentElement.getAttribute("data-v2-font-size")).toBe(
      "xs",
    );

    fireEvent.click(screen.getByTestId("settings-font-size-increase"));
    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.SM);

    fireEvent.click(screen.getByTestId("settings-font-size-step-xl"));
    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.XL);

    fireEvent.click(screen.getByRole("tab", { name: /Chế độ Tối/i }));
    const darkPicker = screen.getByTestId("theme-color-picker-dark-primary");
    fireEvent.change(darkPicker, { target: { value: "#8b5cf6" } });

    expect(useV2UiSettingsStore.getState().themeColors).toEqual({
      dark: { primary: "#8b5cf6" },
    });

    fireEvent.click(screen.getByTestId("theme-colors-reset-btn"));
    expect(useV2UiSettingsStore.getState().themeColors).toEqual({});
  });

  it("updates timezone and loading settings inside Chung tab", () => {
    render(<V2UserSettingsDrawer open onClose={vi.fn()} />);

    expect(screen.getByTestId("timezone-system-info")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Chọn múi giờ/i }));

    const tzWrap = screen.getByTestId("settings-timezone-combobox");
    fireEvent.click(within(tzWrap).getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: /Asia\/Tokyo/i }));

    expect(useV2UiSettingsStore.getState().timezone).toBe("Asia/Tokyo");

    fireEvent.click(screen.getByRole("tab", { name: /Theo hệ thống/i }));
    expect(useV2UiSettingsStore.getState().timezone).toBe("system");

    const loadingWrap = screen.getByTestId("settings-loading-variant-combobox");
    fireEvent.click(within(loadingWrap).getByRole("combobox"));
    fireEvent.click(screen.getByRole("option", { name: /Quỹ đạo vệ tinh/i }));

    expect(useV2UiSettingsStore.getState().loadingVariant).toBe(
      V2LoadingVariant.ORBIT,
    );

    const toggle = screen.getByTestId("settings-top-progress-switch");
    fireEvent.click(toggle);
    expect(useV2UiSettingsStore.getState().topProgressBarEnabled).toBe(false);
  });

  it("resets settings to defaults when clicking reset button", () => {
    useV2UiSettingsStore.getState().setFontSize(V2FontSizePreset.XL);
    useV2UiSettingsStore.getState().setLoadingVariant(V2LoadingVariant.GRID);
    useV2UiSettingsStore.getState().setTopProgressBarEnabled(false);
    useV2UiSettingsStore.getState().setShowTabBar(true);

    render(<V2UserSettingsDrawer open onClose={vi.fn()} />);
    fireEvent.click(
      screen.getByRole("button", { name: /Khôi phục mặc định/i }),
    );

    expect(useV2UiSettingsStore.getState().fontSize).toBe(V2FontSizePreset.MD);
    expect(useV2UiSettingsStore.getState().loadingVariant).toBe(
      V2LoadingVariant.SUPERCAR_ROAD,
    );
    expect(useV2UiSettingsStore.getState().topProgressBarEnabled).toBe(true);
    expect(useV2UiSettingsStore.getState().showTabBar).toBe(false);
  });
});
