import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import {
  hasV2Permission,
  useV2HasPermission,
  useV2PermissionChecker,
} from "./useV2HasPermission";

const state = {
  effectivePermissions: [
    { collection: V2ErpResource.INVOICES, actions: ["read", "update"] },
    { collection: V2ErpResource.BANK_STATEMENTS, actions: ["*"] },
  ],
};

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: typeof state) => unknown) => selector(state),
}));

describe("hasV2Permission", () => {
  const permissions = state.effectivePermissions;

  it("allows when no requirement is given", () => {
    expect(hasV2Permission([], undefined)).toBe(true);
  });

  it("defaults the action to read", () => {
    expect(
      hasV2Permission(permissions, { collection: V2ErpResource.INVOICES }),
    ).toBe(true);
  });

  it("rejects an action the user does not have", () => {
    expect(
      hasV2Permission(permissions, {
        collection: V2ErpResource.INVOICES,
        action: V2ErpAction.DELETE,
      }),
    ).toBe(false);
  });

  it("accepts a wildcard action", () => {
    expect(
      hasV2Permission(permissions, {
        collection: V2ErpResource.BANK_STATEMENTS,
        action: V2ErpAction.DELETE,
      }),
    ).toBe(true);
  });

  it("accepts a wildcard collection", () => {
    expect(
      hasV2Permission([{ collection: "*", actions: ["read"] }], {
        collection: V2ErpResource.LOANS,
      }),
    ).toBe(true);
  });

  it("rejects an unknown collection", () => {
    expect(
      hasV2Permission(permissions, { collection: V2ErpResource.LOANS }),
    ).toBe(false);
  });

  it("allows when any requirement in an array matches (OR semantics)", () => {
    expect(
      hasV2Permission(permissions, [
        { collection: V2ErpResource.LOANS },
        { collection: V2ErpResource.INVOICES },
      ]),
    ).toBe(true);
  });

  it("rejects when no requirement in an array matches", () => {
    expect(
      hasV2Permission(permissions, [
        { collection: V2ErpResource.LOANS },
        { collection: V2ErpResource.INVOICES, action: V2ErpAction.DELETE },
      ]),
    ).toBe(false);
  });

  it("allows when requirement array is empty", () => {
    expect(hasV2Permission(permissions, [])).toBe(true);
  });
});

describe("useV2HasPermission", () => {
  it("reads permissions from the auth store", () => {
    const { result } = renderHook(() =>
      useV2HasPermission({
        collection: V2ErpResource.INVOICES,
        action: V2ErpAction.UPDATE,
      }),
    );
    expect(result.current).toBe(true);
  });

  it("exposes a checker for lists", () => {
    const { result } = renderHook(() => useV2PermissionChecker());
    expect(result.current({ collection: V2ErpResource.LOANS })).toBe(false);
    expect(result.current({ collection: V2ErpResource.BANK_STATEMENTS })).toBe(
      true,
    );
  });
});
