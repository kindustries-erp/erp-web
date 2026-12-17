import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2NavigationActionProvider } from "@/v2/shared/context/V2NavigationActionContext";
import { V2PersonalScopeGate } from "./V2PersonalScopeGate";

const authState = vi.hoisted(() => ({ impersonating: false }));

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (
    selector: (s: { impersonation: { active: boolean } | null }) => unknown,
  ) =>
    selector({
      impersonation: authState.impersonating ? { active: true } : null,
    }),
}));

describe("V2PersonalScopeGate", () => {
  beforeEach(() => {
    authState.impersonating = false;
  });

  it("render children khi không ở phiên đăng nhập hộ", () => {
    render(
      <V2PersonalScopeGate>
        <div>personal-content</div>
      </V2PersonalScopeGate>,
    );

    expect(screen.getByText("personal-content")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-forbidden-state")).not.toBeInTheDocument();
  });

  it("chặn mount children và hiển thị V2ForbiddenState khi đang đăng nhập hộ", () => {
    authState.impersonating = true;
    const childSpy = vi.fn();
    function ProtectedChild() {
      childSpy();
      return <div>personal-content</div>;
    }

    render(
      <V2PersonalScopeGate>
        <ProtectedChild />
      </V2PersonalScopeGate>,
    );

    expect(childSpy).not.toHaveBeenCalled();
    expect(screen.queryByText("personal-content")).not.toBeInTheDocument();
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
  });

  it("gọi onGoHome từ V2NavigationActionProvider khi bấm Về trang chủ", () => {
    authState.impersonating = true;
    const onGoHome = vi.fn();
    render(
      <V2NavigationActionProvider onGoHome={onGoHome}>
        <V2PersonalScopeGate>
          <div>personal-content</div>
        </V2PersonalScopeGate>
      </V2NavigationActionProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Về trang chủ" }));
    expect(onGoHome).toHaveBeenCalledTimes(1);
  });
});
