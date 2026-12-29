import { renderHook } from "@testing-library/react";
import { Boxes } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import type { V2SidebarSectionData } from "@/v2/shared/components";
import { useV2ShellSearchItems } from "../useV2ShellSearchItems";

vi.mock("../useV2OpenTabSearchItems", () => ({
  useV2OpenTabSearchItems: () => [],
}));

const item = (id: string, label: string) => ({
  id,
  label,
  icon: Boxes,
  href: `/${id}`,
});
const accounting: V2SidebarSectionData = {
  id: "sec-accounting",
  label: "KẾ TOÁN",
  processGroup: "accounting",
  items: [item("erp-invoices", "Hóa đơn")],
};
const sales: V2SidebarSectionData = {
  id: "sec-sales",
  label: "BÁN HÀNG",
  items: [item("erp-sales-orders", "Đơn bán hàng")],
};

describe("useV2ShellSearchItems", () => {
  it("thêm các câu Tôi muốn của phân hệ người dùng vào được, sau menu", () => {
    const { result } = renderHook(() =>
      useV2ShellSearchItems([], "", [sales, accounting]),
    );
    const sectionsInOrder = result.current.map((i) => i.section);
    expect(sectionsInOrder.lastIndexOf("menu")).toBeLessThan(
      sectionsInOrder.indexOf("intent"),
    );
    const request = result.current.find(
      (i) => i.intentId === "payment-request",
    );
    expect(request).toMatchObject({
      section: "intent",
      processGroup: "accounting",
      category: "Kế toán",
    });
    expect(request?.keywords).toContain("đề nghị thanh toán");
  });

  it("không có nhóm Kế toán trên menu thì không có câu nào", () => {
    const { result } = renderHook(() => useV2ShellSearchItems([], "", [sales]));
    expect(result.current.some((i) => i.section === "intent")).toBe(false);
  });
});
