import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { V2NavigationActionProvider } from "@/v2/shared/context/V2NavigationActionContext";
import { V2PermissionGate } from "./V2PermissionGate";

const state = vi.hoisted(() => ({ allowed: false }));

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => state.allowed,
}));

describe("V2PermissionGate", () => {
  beforeEach(() => {
    state.allowed = false;
  });

  it("chặn mount children và hiển thị V2ForbiddenState khi thiếu quyền", () => {
    const childMountSpy = vi.fn();
    function ProtectedChild() {
      childMountSpy();
      return <div>protected-content</div>;
    }

    render(
      <V2PermissionGate
        permission={{
          collection: V2ErpResource.EMPLOYEES,
          action: V2ErpAction.READ,
        }}
      >
        <ProtectedChild />
      </V2PermissionGate>,
    );

    expect(childMountSpy).not.toHaveBeenCalled();
    expect(screen.queryByText("protected-content")).not.toBeInTheDocument();
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
  });

  it("gọi onGoHome từ V2NavigationActionProvider khi bấm nút Về trang chủ", () => {
    const onGoHome = vi.fn();
    render(
      <V2NavigationActionProvider onGoHome={onGoHome}>
        <V2PermissionGate
          permission={{
            collection: V2ErpResource.EMPLOYEES,
            action: V2ErpAction.READ,
          }}
        >
          <div>protected-content</div>
        </V2PermissionGate>
      </V2NavigationActionProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Về trang chủ" }));
    expect(onGoHome).toHaveBeenCalledTimes(1);
  });

  it("render children khi đủ quyền", () => {
    state.allowed = true;
    render(
      <V2PermissionGate
        permission={{
          collection: V2ErpResource.EMPLOYEES,
          action: V2ErpAction.READ,
        }}
      >
        <div>protected-content</div>
      </V2PermissionGate>,
    );

    expect(screen.getByText("protected-content")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-forbidden-state")).not.toBeInTheDocument();
  });
});
