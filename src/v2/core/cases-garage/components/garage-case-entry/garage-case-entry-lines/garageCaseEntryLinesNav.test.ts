import { afterEach, describe, expect, it } from "vitest";
import { moveGarageLineFocus } from "./garageCaseEntryLinesNav";

const TABLE = `
<table><tbody>
  <tr><td><button>PT</button></td><td><input id="a1" value="HH-1"></td><td><input id="b1" value="Lọc"></td><td><input id="c1" value="1"></td></tr>
  <tr><td><button>PT</button></td><td><input id="a2" value=""></td><td><input id="b2" value=""></td><td><input id="c2" value="1"></td></tr>
</tbody></table>`;

const el = (id: string) => document.getElementById(id) as HTMLInputElement;
const press = (key: string, target: HTMLElement) =>
  moveGarageLineFocus({
    key,
    target,
    altKey: false,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
  });

describe("moveGarageLineFocus", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("mũi tên xuống/lên sang ô cùng cột ở dòng dưới/trên", () => {
    document.body.innerHTML = TABLE;
    expect(press("ArrowDown", el("b1"))).toBe(true);
    expect(document.activeElement).toBe(el("b2"));
    expect(press("ArrowUp", el("b2"))).toBe(true);
    expect(document.activeElement).toBe(el("b1"));
    // Dòng đầu bấm lên, dòng cuối bấm xuống: không chuyển.
    expect(press("ArrowUp", el("b1"))).toBe(false);
    expect(press("ArrowDown", el("b2"))).toBe(false);
  });

  it("danh sách gợi ý đang mở thì lên/xuống để cho ô tìm hàng", () => {
    document.body.innerHTML = TABLE;
    el("a1").setAttribute("aria-expanded", "true");
    expect(press("ArrowDown", el("a1"))).toBe(false);
  });

  it("trái/phải sang ô liền kề khi con trỏ ở mép ô", () => {
    document.body.innerHTML = TABLE;
    const name = el("b1");
    name.setSelectionRange(1, 1);
    expect(press("ArrowRight", name)).toBe(false);
    expect(press("ArrowLeft", name)).toBe(false);

    name.setSelectionRange(name.value.length, name.value.length);
    expect(press("ArrowRight", name)).toBe(true);
    expect(document.activeElement).toBe(el("c1"));

    name.setSelectionRange(0, 0);
    expect(press("ArrowLeft", name)).toBe(true);
    expect(document.activeElement).toBe(el("a1"));
    // Ô đầu tiên của dòng bấm trái: không có ô nhập nào bên trái.
    el("a1").setSelectionRange(0, 0);
    expect(press("ArrowLeft", el("a1"))).toBe(false);
  });

  it("giữ phím bổ trợ thì không chuyển ô", () => {
    document.body.innerHTML = TABLE;
    expect(
      moveGarageLineFocus({
        key: "ArrowDown",
        target: el("b1"),
        altKey: false,
        ctrlKey: false,
        metaKey: false,
        shiftKey: true,
      }),
    ).toBe(false);
  });
});
