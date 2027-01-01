import { beforeEach, describe, expect, it } from "vitest";
import { inertOthers } from "./inertOthers";

const el = (id: string) => document.getElementById(id) as HTMLElement;
const isLocked = (id: string) => el(id).hasAttribute("inert");

describe("inertOthers", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="app"><main id="main"></main><div id="toast"></div></div>
      <div id="collapsed" inert></div>
      <div id="lower"></div>
      <div id="upper"></div>`;
  });

  it("khóa phần còn lại, chừa phần tử được giữ và cha của nó", () => {
    const undo = inertOthers([el("upper"), el("toast")]);
    expect(isLocked("main")).toBe(true);
    expect(isLocked("lower")).toBe(true);
    expect(isLocked("app")).toBe(false);
    expect(isLocked("toast")).toBe(false);
    expect(isLocked("upper")).toBe(false);
    undo();
    expect(isLocked("main")).toBe(false);
    expect(isLocked("lower")).toBe(false);
  });

  it("hai lớp chồng nhau: gỡ một lớp vẫn còn khóa của lớp kia, gọi gỡ hai lần không sao", () => {
    const undoLower = inertOthers([el("lower"), el("upper")]);
    const undoUpper = inertOthers([el("upper")]);
    undoUpper();
    undoUpper();
    expect(isLocked("app")).toBe(true);
    expect(isLocked("lower")).toBe(false);
    undoLower();
    expect(isLocked("app")).toBe(false);
  });

  it("không gỡ inert có sẵn", () => {
    inertOthers([el("upper")])();
    expect(isLocked("collapsed")).toBe(true);
  });
});
