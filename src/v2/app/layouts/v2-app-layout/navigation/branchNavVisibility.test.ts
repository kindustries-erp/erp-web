import { describe, expect, it } from "vitest";
import {
  hasBranchRestrictedGrant,
  isBranchNavItemHidden,
} from "./branchNavVisibility";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

const BRANCHES = [
  {
    id: "id-pq",
    code: "PQ",
    name: "Phổ Quang",
    branchNo: "01",
    unitKeys: ["garage"],
  },
  {
    id: "id-dt",
    code: "ĐT",
    name: "Đào Trí",
    branchNo: "02",
    unitKeys: ["dao-tri"],
  },
];
const read = (collection: string) => ({ collection, action: "read" }) as never;
const item = (
  branch: string,
  permission: V2PermissionRequirement = read("invoices"),
) => ({
  id: `branch:${branch}:invoices-finance`,
  permission,
});

describe("isBranchNavItemHidden", () => {
  const daoTri = [{ collection: "invoices", branchIds: ["id-dt"] }];

  it("người giới hạn Đào Trí chỉ thấy mục của Đào Trí", () => {
    expect(isBranchNavItemHidden(item("dao-tri"), daoTri, BRANCHES)).toBe(
      false,
    );
    expect(isBranchNavItemHidden(item("garage"), daoTri, BRANCHES)).toBe(true);
  });

  it("người xem toàn công ty thấy mọi nhóm, không cần danh sách chi nhánh", () => {
    const all = [{ collection: "invoices" }];
    expect(isBranchNavItemHidden(item("garage"), all, undefined)).toBe(false);
    expect(
      isBranchNavItemHidden(item("garage"), [{ collection: "*" }], undefined),
    ).toBe(false);
  });

  it("chưa tải xong danh sách chi nhánh thì ẩn với người bị giới hạn", () => {
    expect(isBranchNavItemHidden(item("dao-tri"), daoTri, undefined)).toBe(
      true,
    );
  });

  it("mục cần một trong nhiều quyền: một quyền không giới hạn là đủ để hiện", () => {
    const either: V2PermissionRequirement = [
      read("bank_statements"),
      read("cash_statements"),
    ];
    const mixed = [
      { collection: "bank_statements", branchIds: ["id-dt"] },
      { collection: "cash_statements" },
    ];
    expect(isBranchNavItemHidden(item("garage", either), mixed, BRANCHES)).toBe(
      false,
    );
    const bankOnly = [{ collection: "bank_statements", branchIds: ["id-dt"] }];
    expect(
      isBranchNavItemHidden(item("garage", either), bankOnly, BRANCHES),
    ).toBe(true);
  });

  it("mục thường không bị ảnh hưởng", () => {
    expect(
      isBranchNavItemHidden(
        { id: "invoices-finance", permission: read("invoices") },
        daoTri,
        BRANCHES,
      ),
    ).toBe(false);
  });
});

describe("hasBranchRestrictedGrant", () => {
  it("chỉ đúng khi có quyền mang branchIds", () => {
    expect(hasBranchRestrictedGrant([{ collection: "invoices" }])).toBe(false);
    expect(
      hasBranchRestrictedGrant([{ collection: "invoices", branchIds: ["x"] }]),
    ).toBe(true);
  });
});
