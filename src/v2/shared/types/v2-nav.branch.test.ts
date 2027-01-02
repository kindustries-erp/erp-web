import { Package } from "lucide-react";
import { describe, expect, it } from "vitest";
import {
  buildV2BranchNavId,
  parseV2BranchNavId,
  resolveV2ActiveNavId,
  type V2NavItem,
} from "./v2-nav.type";

const item = (id: string): V2NavItem => ({
  id,
  label: id,
  icon: Package,
  href: "/",
});

describe("mục menu theo chi nhánh", () => {
  it("dựng và đọc id `branch:<mã>:<trang>`", () => {
    const id = buildV2BranchNavId("dao-tri", "invoices-finance");
    expect(id).toBe("branch:dao-tri:invoices-finance");
    expect(parseV2BranchNavId(id)).toEqual({
      branch: "dao-tri",
      page: "invoices-finance",
    });
    expect(parseV2BranchNavId("invoices-finance")).toBeNull();
    expect(parseV2BranchNavId("branch:dao-tri")).toBeNull();
    expect(parseV2BranchNavId("branch::x")).toBeNull();
  });

  const scoped = buildV2BranchNavId("dao-tri", "invoice-debts");
  const both = [{ items: [item("invoice-debts"), item(scoped)] }];

  it("có `?branch=` khớp thì chọn mục của nhóm đơn vị", () => {
    expect(resolveV2ActiveNavId(both, "invoice-debts", "dao-tri")).toBe(scoped);
  });

  it("link cũ ghi mã chi nhánh vẫn sáng mục của nhóm đang gắn với chi nhánh đó", () => {
    const branches = [
      {
        id: "id-dt",
        code: "ĐT",
        name: "Đào Trí",
        branchNo: "02",
        unitKeys: ["dao-tri"],
      },
      { id: "id-pq", code: "PQ", name: "Phổ Quang", branchNo: "01" },
    ];
    for (const param of ["ĐT02", "đt", "id-dt"])
      expect(resolveV2ActiveNavId(both, "invoice-debts", param, branches)).toBe(
        scoped,
      );
    expect(resolveV2ActiveNavId(both, "invoice-debts", "PQ01", branches)).toBe(
      "invoice-debts",
    );
  });

  it("không có `?branch= hoặc chi nhánh khác thì chọn mục trang thường", () => {
    expect(resolveV2ActiveNavId(both, "invoice-debts", null)).toBe(
      "invoice-debts",
    );
    expect(resolveV2ActiveNavId(both, "invoice-debts", "PQ01")).toBe(
      "invoice-debts",
    );
  });

  it("mục trang thường bị ẩn (quyền giới hạn chi nhánh) thì chọn mục của nhóm", () => {
    expect(
      resolveV2ActiveNavId([{ items: [item(scoped)] }], "invoice-debts", null),
    ).toBe(scoped);
  });

  it("trang không có mục theo chi nhánh thì giữ nguyên", () => {
    expect(resolveV2ActiveNavId(both, "home", "dao-tri")).toBe("home");
  });
});
