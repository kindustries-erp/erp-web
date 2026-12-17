import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { V2_PAGE_REGISTRY } from "./v2PageRegistry";
import { describe, expect, it } from "vitest";
import { resolveV2Route, isAdminPath, type V2RouteDef } from "./v2RouteConfig";

describe("resolveV2Route", () => {
  it("matches a route by exact path", () => {
    expect(resolveV2Route("/v2/inventory")?.id).toBe("inventory");
  });

  it("matches nested paths under a route", () => {
    expect(resolveV2Route("/v2/sales-orders/123")?.id).toBe("sales-orders");
  });

  it("matches admin routes under /v2/admin", () => {
    expect(resolveV2Route("/v2/admin/dashboard")?.id).toBe("admin-dashboard");
    expect(resolveV2Route("/v2/admin/dashboard")?.isAdmin).toBe(true);
    expect(resolveV2Route("/v2/admin/audit-logs")?.id).toBe("admin-audit-logs");
  });

  it("mục Nhật ký hoạt động của admin dùng trang audit thật và quyền read", () => {
    const route = resolveV2Route("/v2/admin/audit-logs");
    expect(route?.permission).toEqual({
      collection: V2ErpResource.ACTIVITY_LOGS,
      action: V2ErpAction.READ,
    });
    expect(V2_PAGE_REGISTRY["admin-audit-logs"]).toBeTypeOf("function");
  });

  it("identifies admin paths correctly with isAdminPath", () => {
    expect(isAdminPath("/v2/admin")).toBe(true);
    expect(isAdminPath("/v2/admin/dashboard")).toBe(true);
    expect(isAdminPath("/v2/admin/users")).toBe(true);
    expect(isAdminPath("/v2/sales-orders")).toBe(false);
    expect(isAdminPath("/v2")).toBe(false);
  });

  it("registers business partner routes with read permission", () => {
    expect(resolveV2Route("/v2/customers")?.permission).toEqual({
      collection: "business_partners",
      action: "read",
    });
    expect(resolveV2Route("/v2/suppliers")?.id).toBe("suppliers");
  });

  it("registers invoices route with read permission", () => {
    expect(resolveV2Route("/v2/invoices")?.permission).toEqual({
      collection: "invoices",
      action: "read",
    });
    expect(resolveV2Route("/v2/invoices")?.id).toBe("invoices");
  });

  it("does not match a path that only shares a prefix", () => {
    expect(resolveV2Route("/v2/sales-orders-archive")).toBeNull();
  });

  it("returns null for the home path", () => {
    expect(resolveV2Route("/v2")).toBeNull();
  });

  it("prefers the longest matching route", () => {
    const routes: V2RouteDef[] = [
      { id: "parent", path: "/v2/a", title: "A" },
      { id: "child", path: "/v2/a/b", title: "B" },
    ];
    expect(resolveV2Route("/v2/a/b/c", routes)?.id).toBe("child");
  });
});
