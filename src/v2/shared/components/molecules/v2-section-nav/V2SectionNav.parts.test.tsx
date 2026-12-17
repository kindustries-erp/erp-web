import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FileText, QrCode } from "lucide-react";
import { DrawerSection } from "../v2-drawer-section";
import { V2SectionNav } from "./V2SectionNav";
import {
  V2SectionNavVariant,
  V2SectionStatus,
  type V2SectionNavItem,
} from "./V2SectionNav.type";

const S = V2SectionStatus;
const base: V2SectionNavItem[] = [
  {
    key: "info",
    label: "Thông tin phiếu",
    shortLabel: "Thông tin",
    status: S.COMPLETE,
  },
  { key: "qr", label: "Chuyển khoản & QR", shortLabel: "QR", status: S.EMPTY },
  { key: "note", label: "Ghi chú", status: S.PARTIAL },
];

function Form({ items = base }: { items?: V2SectionNavItem[] }) {
  return (
    <div style={{ overflowY: "auto" }}>
      <V2SectionNav items={items} ariaLabel="Mục lục" />
      {items.map((i) => (
        <DrawerSection key={i.key} title={i.label} sectionKey={i.key}>
          <span>{i.key}</span>
        </DrawerSection>
      ))}
    </div>
  );
}

const item = (key: string) =>
  document.querySelector(`[data-section-nav-item="${key}"]`) as HTMLElement;
const label = (key: string) =>
  item(key).querySelector("[data-section-nav-label]");

describe("V2SectionNav: các phần", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 0;
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("không còn tiêu đề trên thanh; nhãn ngắn hiện, tên đầy đủ ở data-label và tên đọc", () => {
    render(<Form />);
    expect(screen.queryByText("Mục lục")).toBeNull();
    expect(label("info")).toHaveTextContent("Thông tin");
    expect(item("info").dataset.label).toBe("Thông tin phiếu");
    expect(item("info")).toHaveAccessibleName(/^Thông tin phiếu, đã có/);
    expect(label("note")).toHaveTextContent("Ghi chú");
  });

  it("vạch nối giữa các mục: tô khi mục trước đã có thông tin", () => {
    render(<Form />);
    const links = document.querySelectorAll("[data-section-nav-connector]");
    expect(links).toHaveLength(2);
    expect((links[0] as HTMLElement).dataset.sectionNavConnector).toBe("done");
    expect((links[1] as HTMLElement).dataset.sectionNavConnector).toBe("todo");
  });

  it("vòng đang xem dùng primary; chỉ mục đang xem nhận Tab", () => {
    render(<Form />);
    fireEvent.click(item("qr"));
    const marker = item("qr").querySelector("[data-status]") as HTMLElement;
    expect(marker.className).toContain("bg-primary");
    expect(item("qr").tabIndex).toBe(0);
    expect(item("info").tabIndex).toBe(-1);
  });

  it("bàn phím: → sang mục kế, End về cuối, Home về đầu", () => {
    render(<Form />);
    fireEvent.click(item("info"));
    item("info").focus();
    fireEvent.keyDown(item("info"), { key: "ArrowRight" });
    expect(document.activeElement).toBe(item("qr"));
    fireEvent.keyDown(item("qr"), { key: "End" });
    expect(document.activeElement).toBe(item("note"));
    fireEvent.keyDown(item("note"), { key: "Home" });
    expect(document.activeElement).toBe(item("info"));
  });

  it("ô tổng kết: đã có/tổng; có lỗi thì là nút cuộn tới nhóm lỗi đầu tiên", () => {
    const { rerender } = render(<Form />);
    const summary = () => screen.getByTestId("v2-section-nav-summary");
    expect(summary()).toHaveTextContent("1/3");
    expect(summary().dataset.kind).toBe("done");
    const withError = base.map((i) =>
      i.key === "note" ? { ...i, status: S.ERROR } : i,
    );
    rerender(<Form items={withError} />);
    expect(summary().dataset.kind).toBe("errors");
    expect(summary()).toHaveTextContent("1 lỗi");
    fireEvent.click(summary());
    expect(item("note")).toHaveAttribute("aria-current", "location");
  });

  it("không mục nào có trạng thái thì không có ô tổng kết", () => {
    render(<Form items={base.map(({ key, label }) => ({ key, label }))} />);
    expect(screen.queryByTestId("v2-section-nav-summary")).toBeNull();
  });

  it("tự thu gọn khi thiếu chỗ: chỉ mục đang xem còn chữ", () => {
    const sw = vi
      .spyOn(HTMLElement.prototype, "scrollWidth", "get")
      .mockReturnValue(600);
    const cw = vi
      .spyOn(HTMLElement.prototype, "clientWidth", "get")
      .mockReturnValue(300);
    render(<Form />);
    fireEvent.click(item("qr"));
    expect(screen.getByTestId("v2-section-nav")).toHaveAttribute(
      "data-compact",
      "true",
    );
    expect(label("info")).toBeNull();
    expect(label("qr")).toHaveTextContent("QR");
    expect(item("info")).toHaveAccessibleName(/^Thông tin phiếu/);
    sw.mockRestore();
    cw.mockRestore();
  });

  it("pill: rounded-md như nút, trượt bằng translate3d, lần đặt đầu không có hiệu ứng", () => {
    const ow = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockReturnValue(90);
    render(<Form />);
    const pill = screen.getByTestId("v2-section-nav-indicator");
    expect(pill.className).toContain("rounded-md");
    expect(pill.className).not.toContain("rounded-full");
    expect(pill.dataset.ready).toBe("true");
    expect(pill.style.transform).toMatch(/^translate3d\(/);
    expect(pill.style.left).toBe("");
    expect(pill.style.transition).toBe("");
    fireEvent.click(item("note"));
    expect(pill.style.transform).toMatch(/^translate3d\(/);
    expect(pill.style.width).toBe("90px");
    ow.mockRestore();
  });

  it("không còn vạch tiến độ; khung cuộn chừa 1px cho viền pill; lề cân theo padding drawer", () => {
    render(<Form />);
    expect(screen.queryByTestId("v2-section-nav-progress")).toBeNull();
    expect(document.querySelector('[data-size="hairline"]')).toBeNull();
    const scroller = item("info").parentElement!;
    expect(scroller.className).toContain("px-px");
    // Ô tổng kết cùng hàng với khung cuộn.
    expect(
      scroller.parentElement!.contains(
        screen.getByTestId("v2-section-nav-summary"),
      ),
    ).toBe(true);
    const nav = screen.getByTestId("v2-section-nav");
    for (const cls of [
      "-mt-1",
      "-top-1",
      "sm:-mt-2",
      "sm:-top-2",
      "md:-mt-[10px]",
      "md:-top-[10px]",
      "-mb-1",
    ])
      expect(nav.className).toContain(cls);
  });

  it("header: số thứ tự nằm trong vòng tròn khi checked, hiện icon, click mới hiện full text, không scroll", () => {
    const iconItems: V2SectionNavItem[] = [
      {
        key: "info",
        label: "Thông tin phiếu",
        shortLabel: "Thông tin",
        icon: FileText,
        status: S.COMPLETE,
      },
      {
        key: "qr",
        label: "Chuyển khoản & QR",
        shortLabel: "Chuyển khoản",
        icon: QrCode,
        status: S.EMPTY,
      },
    ];
    render(
      <div style={{ overflowY: "auto" }}>
        <V2SectionNav
          items={iconItems}
          ariaLabel="Mục lục"
          variant={V2SectionNavVariant.HEADER}
        />
        {iconItems.map((i) => (
          <DrawerSection key={i.key} title={i.label} sectionKey={i.key}>
            <span>{i.key}</span>
          </DrawerSection>
        ))}
      </div>,
    );
    const infoMarker = item("info").querySelector(
      "[data-status]:not(button)",
    ) as HTMLElement;
    expect(infoMarker.querySelector("[data-section-nav-icon]")).toBeTruthy();
    expect(item("info").querySelector("[data-section-nav-index]")).toBeNull();
    expect(item("info").parentElement?.className).toContain("overflow-hidden");
    expect(screen.queryByTestId("v2-section-nav-traveler")).toBeNull();

    fireEvent.click(item("info"));
    expect(label("info")).toHaveTextContent("Thông tin phiếu");
    expect(label("qr")).toBeNull();

    fireEvent.click(item("qr"));
    expect(label("qr")).toHaveTextContent("Chuyển khoản & QR");
    expect(label("info")).toBeNull();
  });
});
