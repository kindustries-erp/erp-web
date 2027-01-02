import { describe, expect, it } from "vitest";
import {
  isV2BranchScopedRequest,
  pickV2PageBranchId,
  resolveV2PageBranchScope,
  restrictedV2BranchIds,
} from "./v2PageBranchScope";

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

describe("resolveV2PageBranchScope", () => {
  it("nhận mã kèm số, mã và id", () => {
    expect(resolveV2PageBranchScope(BRANCHES, "ĐT02")?.id).toBe("id-dt");
    expect(resolveV2PageBranchScope(BRANCHES, "đt")?.id).toBe("id-dt");
    expect(resolveV2PageBranchScope(BRANCHES, "id-pq")?.label).toBe(
      "PQ · Phổ Quang",
    );
  });

  it("khóa nhóm đơn vị được ưu tiên hơn mã chi nhánh", () => {
    expect(resolveV2PageBranchScope(BRANCHES, "dao-tri")?.id).toBe("id-dt");
    const moved = [
      { id: "id-a", code: "GARAGE", name: "Kho cũ" },
      { id: "id-q7", code: "Q7", name: "Quận 7", unitKeys: ["garage"] },
    ];
    expect(resolveV2PageBranchScope(moved, "garage")?.id).toBe("id-q7");
  });

  it("không khớp hoặc trống thì null", () => {
    expect(resolveV2PageBranchScope(BRANCHES, "XX")).toBeNull();
    expect(resolveV2PageBranchScope(BRANCHES, null)).toBeNull();
  });
});

describe("isV2BranchScopedRequest", () => {
  it("chỉ nhận API dùng chung bảng", () => {
    expect(isV2BranchScopedRequest("/api/v2/invoices")).toBe(true);
    expect(isV2BranchScopedRequest("/api/v2/invoices/abc/attachments")).toBe(
      true,
    );
    expect(isV2BranchScopedRequest("http://x:1/api/v2/employees?page=1")).toBe(
      true,
    );
    expect(isV2BranchScopedRequest("/api/v1/erp-invoices/debts")).toBe(false);
    expect(isV2BranchScopedRequest("/api/v2/invoice-debts-finance")).toBe(true);
    expect(
      isV2BranchScopedRequest("/api/v2/invoice-debts-finance/column-options"),
    ).toBe(true);
    expect(isV2BranchScopedRequest("/api/v2/invoices-other")).toBe(false);
    expect(isV2BranchScopedRequest("/api/v2/cashflow-garage/vouchers")).toBe(
      false,
    );
    // Danh sách chi nhánh cũng theo trang, để cột và ô chọn chi nhánh chỉ còn chi nhánh đang khóa.
    expect(isV2BranchScopedRequest("/api/v2/branches?page=1")).toBe(true);
    expect(isV2BranchScopedRequest(undefined)).toBe(false);
  });
});

describe("phạm vi theo quyền", () => {
  const perms = [
    { collection: "invoices", actions: ["read"], branchIds: ["id-dt"] },
    { collection: "employees", actions: ["read"] },
  ];

  it("đọc chi nhánh bị giới hạn của một tài nguyên", () => {
    expect(restrictedV2BranchIds(perms, "invoices")).toEqual(["id-dt"]);
    expect(restrictedV2BranchIds(perms, "employees")).toEqual([]);
    expect(restrictedV2BranchIds(perms, undefined)).toEqual([]);
  });

  it("người bị giới hạn luôn về chi nhánh của mình", () => {
    expect(pickV2PageBranchId(null, [])).toBeNull();
    expect(pickV2PageBranchId("id-pq", [])).toBe("id-pq");
    expect(pickV2PageBranchId(null, ["id-dt"])).toBe("id-dt");
    expect(pickV2PageBranchId("id-pq", ["id-dt"])).toBe("id-dt");
    expect(pickV2PageBranchId("id-dt", ["id-pq", "id-dt"])).toBe("id-dt");
  });
});
