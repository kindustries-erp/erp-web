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
    const id = buildV2BranchNavId("ĐT02", "invoices-finance");
    expect(id).toBe("branch:ĐT02:invoices-finance");
    expect(parseV2BranchNavId(id)).toEqual({
      branch: "ĐT02",
      page: "invoices-finance",
    });
    expect(parseV2BranchNavId("invoices-finance")).toBeNull();
    expect(parseV2BranchNavId("branch:ĐT02")).toBeNull();
    expect(parseV2BranchNavId("branch::x")).toBeNull();
  });

  const scoped = buildV2BranchNavId("ĐT02", "invoice-debts");
  const both = [{ items: [item("invoice-debts"), item(scoped)] }];

  it("có `?branch=` khớp thì chọn mục của nhóm đơn vị", () => {
    expect(resolveV2ActiveNavId(both, "invoice-debts", "ĐT02")).toBe(scoped);
    expect(resolveV2ActiveNavId(both, "invoice-debts", "đt")).toBe(scoped);
  });

  it("không có `?branch=` hoặc chi nhánh khác thì chọn mục trang thường", () => {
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
    expect(resolveV2ActiveNavId(both, "home", "ĐT02")).toBe("home");
  });
});
