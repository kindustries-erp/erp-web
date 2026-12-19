import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { ErpHome } from "./ErpHome";

const auth = vi.hoisted(() => ({
  employee: null as { email: string } | null,
  effectivePermissions: [] as { collection: string; actions: string[] }[],
  impersonation: null,
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: typeof auth) => unknown) => selector(auth),
}));
vi.mock("@/v2/modules/erp-home", () => ({
  ErpHomePage: ({ isAdmin }: { isAdmin: boolean }) => (
    <div>{isAdmin ? "home-admin" : "home-staff"}</div>
  ),
}));

const garage = [
  { collection: V2ErpResource.GARAGE, actions: [V2ErpAction.READ] },
];

describe("ErpHome", () => {
  beforeEach(() => {
    auth.employee = { email: "staff@example.com" };
    auth.effectivePermissions = garage;
  });

  it("truyền đúng vai người đang đăng nhập", () => {
    render(<ErpHome onNavigate={vi.fn()} />);
    expect(screen.getByText("home-staff")).toBeInTheDocument();
    auth.employee = { email: "admin@liouni.com" };
    render(<ErpHome onNavigate={vi.fn()} />);
    expect(screen.getByText("home-admin")).toBeInTheDocument();
  });

  it("không có trang nào được phép thì hiện 403, chưa tải xong hồ sơ thì để trống", () => {
    auth.effectivePermissions = [];
    const { unmount } = render(<ErpHome onNavigate={vi.fn()} />);
    expect(screen.getByText(/403/)).toBeInTheDocument();
    unmount();
    auth.employee = null;
    const { container } = render(<ErpHome onNavigate={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
