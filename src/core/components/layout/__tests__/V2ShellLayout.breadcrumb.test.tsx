// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { LayoutGrid, Users } from "lucide-react";
import { useAppStore } from "@/core/config/appStore";
import { V2Breadcrumb, type V2BreadcrumbItem } from "@/v2/shared/components";
import { V2ShellLayout } from "../V2ShellLayout";

const sections = vi.hoisted(() => ({ value: [] as unknown[] }));

// Chỉ cần breadcrumb mà shell truyền xuống layout
vi.mock("@/v2/app/layouts/v2-app-layout", () => ({
  V2AppLayout: ({ breadcrumbs }: { breadcrumbs: V2BreadcrumbItem[] }) => (
    <V2Breadcrumb items={breadcrumbs} interactive={false} />
  ),
}));
vi.mock("@/v2/app/layouts/v2-app-layout/navigation", () => ({
  useV2ShellNavSections: () => sections.value,
}));
vi.mock("@/v2/modules/company-profile-management", () => ({
  ErpCompanyProfileDrawer: () => null,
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

sections.value = [
  {
    id: "garage",
    label: "GARAGE",
    items: [
      {
        id: "garage-cases-legacy",
        label: "Phiếu dịch vụ",
        icon: Users,
        href: "#",
      },
    ],
  },
  {
    id: "system",
    label: "HỆ THỐNG",
    items: [
      {
        id: "access",
        label: "Quản lý truy cập",
        icon: LayoutGrid,
        href: "#",
        children: [
          {
            id: "users-management",
            label: "Người dùng",
            icon: Users,
            href: "#",
          },
          { id: "permission", label: "Vai trò", icon: Users, href: "#" },
        ],
      },
    ],
  },
];

describe("V2ShellLayout breadcrumb", () => {
  it("bấm cấp breadcrumb mở menu, chọn mục thì chuyển trang", async () => {
    act(() => {
      useAppStore.getState().resetTabsToDefault("users-management", false);
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <V2ShellLayout>nội dung</V2ShellLayout>
      </QueryClientProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Hệ thống" }));
    // Cột trái là các phân hệ cùng cấp; cột phải đang là mục con của "Hệ thống".
    expect(
      await screen.findByTestId("breadcrumb-level-item-system"),
    ).toHaveAttribute("aria-current", "true");
    expect(
      screen.getByTestId("top-nav-mega-item-permission"),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("breadcrumb-level-item-garage"));
    fireEvent.click(
      screen.getByTestId("top-nav-mega-item-garage-cases-legacy"),
    );

    expect(useAppStore.getState().currentPage).toBe("garage-cases-legacy");
  });
});
