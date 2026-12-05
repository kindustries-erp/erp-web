import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { DrawerSection } from "../v2-drawer-section";
import { V2SectionNav } from "./V2SectionNav";
import { V2SectionStatus } from "./V2SectionNav.type";
import { pickV2ActiveSection, revealV2Section } from "./v2SectionNav.helper";

const items = [
  { key: "info", label: "Thông tin", status: V2SectionStatus.COMPLETE },
  {
    key: "qr",
    label: "Chuyển khoản & QR",
    status: V2SectionStatus.ERROR,
    hint: "thiếu số tài khoản",
  },
  { key: "files", label: "Đính kèm", status: V2SectionStatus.EMPTY },
  {
    key: "note",
    label: "Ghi chú",
    status: V2SectionStatus.PARTIAL,
    progress: 0.25,
  },
];

function Form({ list = items }: { list?: typeof items }) {
  return (
    <div style={{ overflowY: "auto" }} data-testid="scroller">
      <V2SectionNav items={list} ariaLabel="Mục lục" />
      <DrawerSection title="Thông tin" sectionKey="info">
        <span>ô thông tin</span>
      </DrawerSection>
      <DrawerSection title="QR" sectionKey="qr" defaultCollapsed>
        <span>ô qr</span>
      </DrawerSection>
    </div>
  );
}

const item = (key: string) =>
  document.querySelector(`[data-section-nav-item="${key}"]`) as HTMLElement;

describe("V2SectionNav", () => {
  const scrollIntoView = vi.fn();
  beforeEach(() => {
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 0;
    });
  });
  afterEach(() => {
    scrollIntoView.mockReset();
    vi.restoreAllMocks();
  });

  it("là nav (không phải tab); đúng một mục đang xem", () => {
    render(<Form />);
    expect(screen.getByRole("navigation", { name: "Mục lục" })).toBeVisible();
    expect(screen.queryByRole("tab")).toBeNull();
    expect(document.querySelectorAll('[aria-current="location"]')).toHaveLength(
      1,
    );
    expect(screen.getByTestId("v2-section-nav-indicator")).toBeInTheDocument();
    expect(screen.queryByTestId("v2-section-nav-progress")).toBeNull();
  });

  it("vòng trạng thái: ✓, !, số thứ tự nét đứt, nửa đầy; chữ ẩn đọc được trạng thái", () => {
    render(<Form />);
    const marker = (key: string) =>
      item(key).querySelector("[data-status]:not(button)") as HTMLElement;
    expect(marker("info").dataset.status).toBe("complete");
    expect(marker("info").querySelector("svg")).not.toBeNull();
    expect(marker("qr")).toHaveTextContent("!");
    expect(marker("files")).toHaveTextContent("03");
    expect(marker("note")).toHaveTextContent("04");
    expect(marker("note").dataset.status).toBe("partial");
    expect(marker("note").dataset.progress).toBe("0.25");
    // Màu theo tone chung của theme, không viết cứng.
    expect(marker("info").className).toContain("bg-approve-fg");
    expect(marker("qr").className).toContain("bg-destructive");
    expect(marker("note").className).toContain("var(--warn-fg)");
    for (const key of ["info", "qr", "files", "note"])
      expect(marker(key).className).not.toMatch(/(emerald|rose|amber|teal)-\d/);
    expect(item("qr")).toHaveAccessibleName(/có lỗi: thiếu số tài khoản/);
    expect(item("files")).toHaveAccessibleName(/chưa có thông tin/);
    fireEvent.click(item("info"));
    expect(item("info")).toHaveAccessibleName(
      "Thông tin, đã có thông tin, đang xem",
    );
    expect(item("qr").className).toContain("text-destructive");
  });

  it("không truyền trạng thái: chỉ hiện số thứ tự, tên không thêm chữ ẩn", () => {
    render(
      <Form list={items.map(({ key, label }) => ({ key, label })) as never} />,
    );
    expect(item("qr")).toHaveAccessibleName("Chuyển khoản & QR");
  });

  it("bấm mục: mở nhóm đang thu gọn, cuộn tới và tô mục đó", () => {
    render(<Form />);
    const toggle = document
      .querySelector('[data-section-key="qr"]')!
      .querySelector("[data-testid=drawer-section-toggle-btn]")!;
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(item("qr"));
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(scrollIntoView).toHaveBeenCalled();
    expect(item("qr")).toHaveAttribute("aria-current", "location");
    expect(item("info")).not.toHaveAttribute("aria-current");
  });

  it("bấm mục rồi cuộn mượt: sự kiện cuộn giữa chừng không kéo về mục khác", () => {
    render(<Form />);
    const scroller = screen.getByTestId("scroller");
    // jsdom: mọi nhóm có top = 0, nên dò theo vị trí sẽ chọn nhóm cuối ("qr").
    fireEvent.click(item("info"));
    fireEvent.scroll(scroller);
    fireEvent.scroll(scroller);
    expect(item("info")).toHaveAttribute("aria-current", "location");
    // Người dùng tự lăn chuột: mở khóa, cuộn tiếp thì dò lại như thường.
    fireEvent.wheel(scroller);
    fireEvent.scroll(scroller);
    expect(item("qr")).toHaveAttribute("aria-current", "location");
  });

  it("revealV2Section: không thấy nhóm thì trả false", () => {
    render(<Form />);
    expect(revealV2Section("khong-co")).toBe(false);
    let ok = false;
    act(() => {
      ok = revealV2Section("info");
    });
    expect(ok).toBe(true);
  });

  it("pickV2ActiveSection: lấy nhóm cuối đã qua vạch, chưa qua thì nhóm đầu", () => {
    const tops = [
      { key: "a", top: 100 },
      { key: "b", top: 300 },
      { key: "c", top: 700 },
    ];
    expect(pickV2ActiveSection(tops, 320)).toBe("b");
    expect(pickV2ActiveSection(tops, 50)).toBe("a");
    expect(pickV2ActiveSection([], 50)).toBeNull();
  });
});
