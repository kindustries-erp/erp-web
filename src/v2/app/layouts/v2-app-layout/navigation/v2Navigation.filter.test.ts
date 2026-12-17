import { describe, expect, it } from "vitest";
import { V2_ROUTES, type V2RouteDef } from "@/v2/app/router/v2RouteConfig";
import { hasV2Permission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpResource } from "@/v2/shared/types";
import { getV2AdminNavigationSections } from "@/v2/app/layouts/v2-admin-layout/navigation";
import {
  filterV2NavItems,
  filterV2NavSections,
  getV2NavigationSections,
} from "./v2Navigation";

const routes: V2RouteDef[] = [
  { id: "open", path: "/v2/open", title: "Open" },
  {
    id: "secure",
    path: "/v2/secure",
    title: "Secure",
    permission: { collection: V2ErpResource.ADMIN_USERS },
  },
];

const can = (requirement?: Parameters<typeof hasV2Permission>[1]) =>
  !requirement ||
  (!Array.isArray(requirement) &&
    requirement.collection !== V2ErpResource.ADMIN_USERS);

describe("filterV2NavItems", () => {
  it("keeps items without a route permission", () => {
    const items = [{ id: "open" }, { id: "unknown" }];
    expect(filterV2NavItems(items, can, routes)).toEqual(items);
  });

  it("hides items whose route requires a missing permission", () => {
    const result = filterV2NavItems(
      [{ id: "open" }, { id: "secure" }],
      can,
      routes,
    );
    expect(result).toEqual([{ id: "open" }]);
  });

  it("shows secured items when the permission is granted", () => {
    const result = filterV2NavItems([{ id: "secure" }], () => true, routes);
    expect(result).toEqual([{ id: "secure" }]);
  });
});

describe("filterV2NavSections", () => {
  const item = (id: string) => ({
    id,
    label: id,
    icon: (() => null) as never,
    href: `/v2/${id}`,
  });

  it("drops sections that end up empty", () => {
    const sections = [
      { id: "a", label: "A", items: [item("open")] },
      { id: "b", label: "B", items: [item("secure")] },
    ];
    const result = filterV2NavSections(sections, can, routes);
    expect(result.map((s) => s.id)).toEqual(["a"]);
  });

  it("hides all permissioned operational and admin nav items when user has no permissions", () => {
    const t = (_k: string, fb?: string) => fb ?? "";
    const checkNone = (req?: Parameters<typeof hasV2Permission>[1]) =>
      hasV2Permission([], req);

    const opsIds = filterV2NavSections(
      getV2NavigationSections(t),
      checkNone,
      V2_ROUTES,
    ).flatMap((s) => s.items.map((i) => i.id));
    expect(opsIds).toEqual(["dashboard", "loans", "settings-app"]);

    const adminSections = filterV2NavSections(
      getV2AdminNavigationSections(t),
      checkNone,
      V2_ROUTES,
    );
    expect(adminSections).toEqual([]);
  });

  it("allows cashflow when user has either bank_statements or cash_statements", () => {
    const t = (_k: string, fb?: string) => fb ?? "";
    const checkBank = (req?: Parameters<typeof hasV2Permission>[1]) =>
      hasV2Permission(
        [{ collection: "bank_statements", actions: ["read"] }],
        req,
      );
    const ids = filterV2NavSections(
      getV2NavigationSections(t),
      checkBank,
      V2_ROUTES,
    ).flatMap((s) => s.items.map((i) => i.id));
    expect(ids).toContain("cashflow");
  });
});
