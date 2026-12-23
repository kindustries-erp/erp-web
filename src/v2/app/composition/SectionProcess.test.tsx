import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SectionProcess } from "./SectionProcess";

const auth = vi.hoisted(() => ({
  employee: null as { email: string } | null,
  impersonation: null,
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: typeof auth) => unknown) => selector(auth),
}));
vi.mock("@/v2/modules/home", () => ({
  SectionProcessPage: (props: {
    group: string | null;
    intentId: string | null;
    isAdmin: boolean;
  }) => (
    <div>
      {`${props.group}|${props.intentId}|${props.isAdmin ? "admin" : "staff"}`}
    </div>
  ),
}));

const go = (url: string) => {
  window.history.pushState(null, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

describe("SectionProcess", () => {
  beforeEach(() => {
    auth.employee = { email: "staff@example.com" };
    window.history.replaceState(null, "", "/workflow?group=accounting");
  });

  it("đọc group, intent trên URL và vai người đăng nhập", () => {
    render(<SectionProcess onNavigate={vi.fn()} onGoHome={vi.fn()} />);
    expect(screen.getByText("accounting|null|staff")).toBeInTheDocument();
  });

  it("URL đổi thì trang đổi theo", () => {
    render(<SectionProcess onNavigate={vi.fn()} onGoHome={vi.fn()} />);
    act(() => go("/workflow?group=accounting&intent=accrual"));
    expect(screen.getByText("accounting|accrual|staff")).toBeInTheDocument();
  });

  it("admin được nhận diện; chưa tải xong hồ sơ thì để trống", () => {
    auth.employee = { email: "admin@liouni.com" };
    const { unmount } = render(
      <SectionProcess onNavigate={vi.fn()} onGoHome={vi.fn()} />,
    );
    expect(screen.getByText("accounting|null|admin")).toBeInTheDocument();
    unmount();
    auth.employee = null;
    const { container } = render(
      <SectionProcess onNavigate={vi.fn()} onGoHome={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
