import * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import {
  minimizeFx570Calculator,
  openFx570Calculator,
} from "@/v2/shared/utils/fx570Launcher";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2Modal } from "./V2Modal";

const viewport = (isMobile: boolean) =>
  vi.spyOn(viewportHook, "useViewport").mockReturnValue({
    width: isMobile ? 390 : 1200,
    height: 800,
    isMobile,
    isTablet: false,
    isDesktop: !isMobile,
  });

const LocalNote: React.FC = () => {
  const [note, setNote] = React.useState("");
  return (
    <input
      aria-label="note"
      value={note}
      onChange={(e) => setNote(e.target.value)}
    />
  );
};

const openCalculator = () => act(() => void openFx570Calculator("100"));
const closeCalculator = () => act(() => void minimizeFx570Calculator(1));
const isInert = (el: Element | null) => Boolean(el?.closest("[inert]"));

describe.each([
  ["desktop", false],
  ["mobile", true],
])("V2Modal khi máy tính mở và thu (%s)", (_name, isMobile) => {
  beforeEach(() => {
    vi.restoreAllMocks();
    viewport(isMobile);
    act(() => useV2MiniViewStore.getState().resetMiniViews());
  });

  it("giữ nguyên phần tử DOM, state cục bộ và con trỏ", () => {
    render(
      <V2Modal open onOpenChange={vi.fn()} title="Modal">
        <LocalNote />
      </V2Modal>,
    );
    const input = screen.getByLabelText("note");
    fireEvent.change(input, { target: { value: "Giao thứ Hai" } });
    input.focus();

    openCalculator();
    expect(screen.getByLabelText("note")).toBe(input);
    expect(input).toHaveFocus();
    closeCalculator();
    expect(screen.getByLabelText("note")).toBe(input);
    expect(input).toHaveValue("Giao thứ Hai");
    expect(input).toHaveFocus();
  });

  it("khóa nền khi không có máy tính, nhả khi máy tính mở, khóa lại khi thu", () => {
    const { unmount } = render(
      <>
        <button type="button">nền</button>
        <V2Modal open onOpenChange={vi.fn()} title="Modal">
          <LocalNote />
        </V2Modal>
      </>,
    );
    const background = screen.getByText("nền");
    expect(isInert(background)).toBe(true);
    expect(isInert(screen.getByLabelText("note"))).toBe(false);
    openCalculator();
    expect(isInert(background)).toBe(false);
    closeCalculator();
    expect(isInert(background)).toBe(true);
    unmount();
    expect(document.querySelector("[inert]")).toBeNull();
  });

  it("thu máy tính khi có hai hộp thoại chồng nhau: chỉ hộp thoại trên dùng được", () => {
    const Stack: React.FC<{ top: boolean }> = ({ top }) => (
      <>
        <V2Modal open onOpenChange={vi.fn()} title="Dưới">
          <input aria-label="dưới" />
        </V2Modal>
        <V2Modal open={top} onOpenChange={vi.fn()} title="Trên">
          <input aria-label="trên" />
        </V2Modal>
      </>
    );
    const { rerender } = render(<Stack top={false} />);
    rerender(<Stack top />);
    openCalculator();
    closeCalculator();
    expect(isInert(screen.getByLabelText("trên"))).toBe(false);
    expect(isInert(screen.getByLabelText("dưới"))).toBe(true);
    rerender(<Stack top={false} />);
    expect(isInert(screen.getByLabelText("dưới"))).toBe(false);
  });

  it("hộp xác nhận mở đè lên rồi đóng: không để sót khóa trên trang", () => {
    const Page: React.FC<{ open: boolean; confirm: boolean }> = (p) => (
      <>
        <button type="button">nền</button>
        <V2Modal open={p.open} onOpenChange={vi.fn()} title="Modal">
          <LocalNote />
        </V2Modal>
        <V2ConfirmModal
          open={p.confirm}
          onOpenChange={vi.fn()}
          title="Xác nhận"
          message="Chắc chưa?"
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
        />
      </>
    );
    const { rerender } = render(<Page open confirm={false} />);
    rerender(<Page open confirm />);
    expect(isInert(screen.getByText("Chắc chưa?"))).toBe(false);
    rerender(<Page open confirm={false} />);
    expect(isInert(screen.getByLabelText("note"))).toBe(false);
    rerender(<Page open={false} confirm={false} />);
    expect(document.querySelector("[inert]")).toBeNull();
    expect(screen.getByText("nền").closest("[aria-hidden]")).toBeNull();
    expect(document.body.style.pointerEvents).not.toBe("none");
  });

  it("bấm lớp phủ thì đóng, bấm trong hộp thoại thì không", () => {
    const onOpenChange = vi.fn();
    render(
      <V2Modal open onOpenChange={onOpenChange} title="Modal">
        <LocalNote />
      </V2Modal>,
    );
    const click = (el: Element) => {
      fireEvent.pointerDown(el);
      fireEvent.click(el);
    };
    click(screen.getByLabelText("note"));
    expect(onOpenChange).not.toHaveBeenCalled();
    const backdrop = document.querySelector("[data-v2-modal-backdrop]");
    expect(isInert(backdrop)).toBe(false);
    click(backdrop as Element);
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("disableInteractOutsideClose chặn đóng khi bấm lớp phủ", () => {
    const onOpenChange = vi.fn();
    render(
      <V2Modal
        open
        onOpenChange={onOpenChange}
        title="Modal"
        disableInteractOutsideClose
      >
        body
      </V2Modal>,
    );
    fireEvent.click(
      document.querySelector("[data-v2-modal-backdrop]") as Element,
    );
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("modal={false} không khóa nền và không vẽ lớp phủ", () => {
    render(
      <>
        <button type="button">nền</button>
        <V2Modal open modal={false} onOpenChange={vi.fn()} title="Modal">
          body
        </V2Modal>
      </>,
    );
    expect(isInert(screen.getByText("nền"))).toBe(false);
    expect(document.querySelector("[data-v2-modal-backdrop]")).toBeNull();
  });
});
