import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ permissions: [] as object[] }));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector: (s: object) => unknown) =>
    selector({ effectivePermissions: auth.permissions }),
}));

import { useCanReadDebtInvoices } from "./useCanReadDebtInvoices";

describe("useCanReadDebtInvoices", () => {
  it.each([
    ["không có quyền hóa đơn", [], false],
    ["có quyền", [{ collection: "invoices", actions: ["read"] }], true],
    [
      "quyền giới hạn chi nhánh",
      [{ collection: "invoices", actions: ["read"], branchIds: ["b1"] }],
      false,
    ],
  ])("%s", (_name, permissions, expected) => {
    auth.permissions = permissions;
    expect(renderHook(() => useCanReadDebtInvoices()).result.current).toBe(
      expected,
    );
  });
});
