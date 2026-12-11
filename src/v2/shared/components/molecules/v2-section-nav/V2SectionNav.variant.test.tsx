import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import * as React from "react";
import { V2SectionNav } from "./V2SectionNav";
import { V2SectionNavVariant, V2SectionStatus } from "./V2SectionNav.type";

const items = [
  { key: "info", label: "Thông tin", status: V2SectionStatus.COMPLETE },
  { key: "note", label: "Ghi chú", status: V2SectionStatus.EMPTY },
];

describe("V2SectionNav variant", () => {
  it("mặc định là body: có class dính đầu thân (sticky)", () => {
    render(<V2SectionNav items={items} ariaLabel="Mục lục" />);
    const nav = screen.getByRole("navigation", { name: "Mục lục" });
    expect(nav.getAttribute("data-variant")).toBe(V2SectionNavVariant.BODY);
    expect(nav.className).toContain("sticky");
  });

  it("variant header: không sticky, không nền/bóng riêng, vẫn render đủ mục", () => {
    render(
      <V2SectionNav
        items={items}
        ariaLabel="Mục lục"
        variant={V2SectionNavVariant.HEADER}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Mục lục" });
    expect(nav.getAttribute("data-variant")).toBe("header");
    expect(nav.className).not.toContain("sticky");
    expect(nav.className).not.toContain("shadow-[0_-18px_0_0");
    expect(nav.querySelectorAll("[data-section-nav-item]").length).toBe(2);
  });

  it("variant header: nút cao h-7 và thanh cuộn không có padding dọc", () => {
    render(
      <V2SectionNav
        items={items}
        ariaLabel="Mục lục"
        variant={V2SectionNavVariant.HEADER}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Mục lục" });
    const link = nav.querySelector("[data-section-nav-item]") as HTMLElement;
    expect(link.className).toContain("h-7");
    expect(link.className).not.toContain("h-8");
    const scroller = link.parentElement as HTMLElement;
    expect(scroller.className).not.toContain("py-1");
    expect(scroller.className).toContain("py-0.5");
  });

  it("variant body giữ nút cao h-8 và thanh cuộn py-1", () => {
    render(<V2SectionNav items={items} ariaLabel="Mục lục" />);
    const nav = screen.getByRole("navigation", { name: "Mục lục" });
    const link = nav.querySelector("[data-section-nav-item]") as HTMLElement;
    expect(link.className).toContain("h-8");
    expect((link.parentElement as HTMLElement).className).toContain("py-1");
  });

  it("nhận scrollRootRef mà không lỗi khi variant header", () => {
    function Host() {
      const root = React.useRef<HTMLDivElement>(null);
      return (
        <div ref={root} style={{ overflowY: "auto" }}>
          <V2SectionNav
            items={items}
            ariaLabel="Mục lục"
            variant={V2SectionNavVariant.HEADER}
            scrollRootRef={root}
          />
        </div>
      );
    }
    render(<Host />);
    expect(screen.getByRole("navigation", { name: "Mục lục" })).toBeTruthy();
  });
});
