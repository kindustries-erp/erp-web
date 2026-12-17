import { describe, it, expect, vi } from "vitest";
import {
  formatBreadcrumbLabel,
  resolveV2BreadcrumbsFromSections,
  type BreadcrumbNavSection,
} from "./breadcrumbHelpers";

describe("formatBreadcrumbLabel", () => {
  it("chuyển các section label viết hoa toàn bộ sang sentence case", () => {
    expect(formatBreadcrumbLabel("KẾ TOÁN")).toBe("Kế toán");
    expect(formatBreadcrumbLabel("BÁN HÀNG")).toBe("Bán hàng");
    expect(formatBreadcrumbLabel("HỆ THỐNG")).toBe("Hệ thống");
    expect(formatBreadcrumbLabel("KHO")).toBe("Kho");
    expect(formatBreadcrumbLabel("CÔNG CỤ")).toBe("Công cụ");
    expect(formatBreadcrumbLabel("GARAGE")).toBe("Garage");
    expect(formatBreadcrumbLabel("ACCOUNTING")).toBe("Accounting");
    expect(formatBreadcrumbLabel("SYSTEM")).toBe("System");
  });

  it("chuẩn hóa từng vế khi có dấu gạch chéo '/'", () => {
    expect(formatBreadcrumbLabel("SẢN XUẤT / XƯỞNG")).toBe("Sản xuất / Xưởng");
    expect(formatBreadcrumbLabel("MANUFACTURING / WORKSHOP")).toBe(
      "Manufacturing / Workshop",
    );
  });

  it("giữ nguyên chuỗi mixed-case và từ viết tắt chuẩn", () => {
    expect(formatBreadcrumbLabel("Hệ thống")).toBe("Hệ thống");
    expect(formatBreadcrumbLabel("Hóa đơn điện tử (v2)")).toBe(
      "Hóa đơn điện tử (v2)",
    );
    expect(formatBreadcrumbLabel("HR")).toBe("HR");
    expect(formatBreadcrumbLabel("ERP")).toBe("ERP");
    expect(formatBreadcrumbLabel("BOM")).toBe("BOM");
    expect(formatBreadcrumbLabel("")).toBe("");
  });
});

describe("resolveV2BreadcrumbsFromSections", () => {
  const mockSections: BreadcrumbNavSection[] = [
    {
      id: "sec-dashboard",
      label: undefined,
      items: [{ id: "dashboard", label: "Tổng quan", href: "/dashboard" }],
    },
    {
      id: "sec-accounting",
      label: "KẾ TOÁN",
      items: [{ id: "cashflow", label: "Dòng tiền", href: "/cashflow" }],
    },
    {
      id: "sec-settings",
      label: "HỆ THỐNG",
      items: [
        {
          id: "sub-access-control",
          label: "Quản lý truy cập",
          href: "/users-management",
          children: [
            {
              id: "users-management",
              label: "Quản lý người dùng",
              href: "/users-management",
            },
            {
              id: "permission",
              label: "Phân quyền & Vai trò",
              href: "/permission",
            },
          ],
        },
      ],
    },
  ];

  it("resolve level 1 khi section không có label (dashboard)", () => {
    expect(resolveV2BreadcrumbsFromSections(mockSections, "dashboard")).toEqual(
      [{ label: "Tổng quan" }],
    );
  });

  it("resolve level 2 và bỏ viết hoa toàn bộ ở item đầu tiên (cashflow)", () => {
    expect(resolveV2BreadcrumbsFromSections(mockSections, "cashflow")).toEqual([
      { label: "Kế toán" },
      { label: "Dòng tiền" },
    ]);
  });

  it("resolve đúng level 3 cho menu con lồng nhau (permission)", () => {
    const onNavigate = vi.fn();
    const result = resolveV2BreadcrumbsFromSections(
      mockSections,
      "permission",
      {
        onNavigate,
      },
    );

    expect(result).toHaveLength(3);
    expect(result[0]).toEqual({ label: "Hệ thống" });
    expect(result[1].label).toBe("Quản lý truy cập");
    expect(result[1].onClick).toBeTypeOf("function");
    expect(result[2]).toEqual({ label: "Phân quyền & Vai trò" });

    result[1].onClick?.();
    expect(onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: "sub-access-control" }),
    );
  });

  it("onMenuNavigate: mỗi cấp mang menu gồm các mục ngang hàng với nó", () => {
    const onMenuNavigate = vi.fn();
    const [section, group, page] = resolveV2BreadcrumbsFromSections(
      mockSections,
      "permission",
      { onMenuNavigate },
    );
    const ids = (crumb: typeof section) =>
      crumb.menu?.section.items.map((i) => i.id);

    // Phân hệ không nhãn (dashboard) góp thẳng trang của nó.
    expect(ids(section)).toEqual([
      "dashboard",
      "sec-accounting",
      "sec-settings",
    ]);
    expect(section.menu?.activeId).toBe("sec-settings");
    expect(section.menu?.section.items[2].children?.map((i) => i.id)).toEqual([
      "sub-access-control",
    ]);
    expect(ids(group)).toEqual(["sub-access-control"]);
    expect(group.menu?.activeId).toBe("sub-access-control");
    expect(ids(page)).toEqual(["users-management", "permission"]);
    expect(page.menu?.activeId).toBe("permission");
    expect(section.menu?.currentId).toBe("permission");
    expect(page.menu?.onNavigate).toBe(onMenuNavigate);
  });

  it("onMenuNavigate: trang nằm ngay dưới phân hệ thì cùng cấp là cả phân hệ", () => {
    const result = resolveV2BreadcrumbsFromSections(mockSections, "cashflow", {
      onMenuNavigate: vi.fn(),
    });
    expect(result[1].menu?.section.id).toBe("sec-accounting");
  });

  it("trả về mảng rỗng khi không tìm thấy activeNavId", () => {
    expect(
      resolveV2BreadcrumbsFromSections(mockSections, "non-existent"),
    ).toEqual([]);
    expect(resolveV2BreadcrumbsFromSections(mockSections, undefined)).toEqual(
      [],
    );
  });
});
