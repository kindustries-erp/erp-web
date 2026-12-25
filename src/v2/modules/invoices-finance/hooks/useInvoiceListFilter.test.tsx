import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useV2ModuleTabState } from "@/v2/shared/hooks/useV2ModuleTabState";
import { useInvoiceListFilter } from "./useInvoiceListFilter";

const open = (search: string) =>
  window.history.replaceState(null, "", `/invoices-finance${search}`);

const setup = () =>
  renderHook(() => ({
    tabs: useV2ModuleTabState({ tabKeys: ["overview", "in", "out"] }),
    in: useInvoiceListFilter("in"),
    out: useInvoiceListFilter("out"),
  }));

describe("useInvoiceListFilter", () => {
  beforeEach(() => open("?tab=in&in.page=3&in.q=an"));

  it("đổi mục thì về trang 1 và giữ điều kiện khác", () => {
    const { result } = setup();
    act(() => result.current.in.setListFilter("pdf-missing"));
    expect(window.location.search).toBe(
      "?tab=in&in.q=an&in.status=pdf-missing",
    );
    expect(result.current.in.listFilter).toBe("pdf-missing");

    act(() => result.current.in.setListFilter("all"));
    expect(window.location.search).toBe("?tab=in&in.q=an");
  });

  it("mua vào và bán ra lọc riêng, quay lại tab cũ vẫn giữ mục đã chọn", () => {
    const { result } = setup();
    act(() => result.current.in.setListFilter("replacement"));
    act(() => result.current.tabs.setActiveTab("out"));
    expect(result.current.out.listFilter).toBe("all");
    expect(result.current.in.listFilter).toBe("replacement");
    expect(window.location.search).not.toContain("in.status");

    act(() => result.current.tabs.setActiveTab("in"));
    expect(window.location.search).toContain("in.status=replacement");
  });

  it("mở từ link có sẵn; giá trị lạ thì về Tất cả", () => {
    open("?tab=out&out.status=pdf-available");
    expect(setup().result.current.out.listFilter).toBe("pdf-available");
    open("?tab=out&out.status=abc");
    expect(setup().result.current.out.listFilter).toBe("all");
  });
});
