import * as React from "react";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { LegacyReadOnlyProvider } from "./legacyReadOnly";
import { useHasAnyPermission, useHasPermission } from "./useHasPermission";

const wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <LegacyReadOnlyProvider>{children}</LegacyReadOnlyProvider>
);

describe("LegacyReadOnlyProvider", () => {
  beforeEach(() => {
    useAuthStore.setState({
      effectivePermissions: [
        {
          collection: "garage",
          actions: ["read", "create", "update", "delete"],
        },
      ],
    } as never);
  });

  it("ngoài provider: giữ nguyên quyền ghi", () => {
    const { result } = renderHook(() => ({
      read: useHasPermission("garage", "read"),
      update: useHasPermission("garage", "update"),
      any: useHasAnyPermission(["garage"], "create"),
    }));
    expect(result.current).toEqual({ read: true, update: true, any: true });
  });

  it("trong provider: chỉ còn quyền đọc", () => {
    const { result } = renderHook(
      () => ({
        read: useHasPermission("garage", "read"),
        create: useHasPermission("garage", "create"),
        update: useHasPermission("garage", "update"),
        del: useHasPermission("garage", "delete"),
        any: useHasAnyPermission(["garage"], "update"),
        anyRead: useHasAnyPermission(["garage"], "read"),
      }),
      { wrapper },
    );
    expect(result.current).toEqual({
      read: true,
      create: false,
      update: false,
      del: false,
      any: false,
      anyRead: true,
    });
  });

  it("trong provider: quyền đọc vẫn cần có quyền thật", () => {
    useAuthStore.setState({ effectivePermissions: [] } as never);
    const { result } = renderHook(() => useHasPermission("garage", "read"), {
      wrapper,
    });
    expect(result.current).toBe(false);
  });
});
