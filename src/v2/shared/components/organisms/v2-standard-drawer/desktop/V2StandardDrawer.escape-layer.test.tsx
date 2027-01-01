import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { V2AutocompleteInput } from "@/v2/shared/components/molecules/v2-autocomplete-input";
import { V2BottomSheet } from "@/v2/shared/components/molecules/v2-bottom-sheet";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2ContextMenu } from "@/v2/shared/components/molecules/v2-context-menu";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { V2TableContextMenu } from "@/v2/shared/components/molecules/v2-table-row-actions";
import * as viewportHook from "@/v2/shared/hooks/useViewport";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/v2/shared/ui/dropdown-menu";
import { V2StandardDrawer } from "../V2StandardDrawer";
import { resetDrawerStack } from "../utils/v2DrawerStack";

type LayerRender = (open: boolean, onClose: () => void) => React.ReactNode;

const menuGroups = [
  { id: "g", items: [{ id: "a", label: "Mục A", onClick: vi.fn() }] },
];

const LAYERS: Record<string, LayerRender> = {
  "hộp thoại": (open, onClose) => (
    <V2Modal open={open} onOpenChange={onClose} title="Lớp trên">
      <div>Nội dung</div>
    </V2Modal>
  ),
  "hộp xác nhận": (open, onClose) => (
    <V2ConfirmModal
      open={open}
      message="Hỏi"
      onConfirm={vi.fn()}
      onCancel={onClose}
    />
  ),
  popover: (open, onClose) => (
    <V2Popover
      open={open}
      onOpenChange={onClose}
      trigger={<button type="button">Nút</button>}
      content={<div>Nội dung</div>}
    />
  ),
  "dropdown-menu": (open, onClose) => (
    <DropdownMenu open={open} onOpenChange={onClose}>
      <DropdownMenuTrigger>Nút</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Mục A</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  "bottom sheet": (open, onClose) => (
    <V2BottomSheet open={open} onOpenChange={onClose} title="Lớp trên">
      <div>Nội dung</div>
    </V2BottomSheet>
  ),
  "menu chuột phải": (open, onClose) => (
    <V2ContextMenu
      position={open ? { x: 1, y: 1 } : null}
      groups={menuGroups}
      onClose={onClose}
    />
  ),
  "menu chuột phải của bảng": (open, onClose) => (
    <V2TableContextMenu
      position={open ? { x: 1, y: 1 } : null}
      groups={menuGroups}
      onClose={onClose}
    />
  ),
};

/** Giữ lớp trên tự đóng như thật; `locked` mô phỏng lớp không cho đóng. */
function Harness({
  layer,
  onLayerClose,
  onDrawerClose,
  locked = false,
}: {
  layer: LayerRender;
  onLayerClose: () => void;
  onDrawerClose: () => void;
  locked?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <V2StandardDrawer id="escape" open onClose={onDrawerClose} title="Drawer">
      <input aria-label="Ô nhập" defaultValue="" />
      <button type="button" onClick={() => setOpen(true)}>
        Mở lớp
      </button>
      {layer(open, () => {
        onLayerClose();
        if (!locked) setOpen(false);
      })}
    </V2StandardDrawer>
  );
}

const pressEscape = () => fireEvent.keyDown(document.body, { key: "Escape" });
/** V2ContextMenu gắn listener sau một nhịp timer. */
const settle = () => act(() => new Promise((r) => setTimeout(r, 5)));
/** Mở sau khi drawer đã gắn xong, như thao tác thật: Radix xếp lớp theo thứ tự gắn. */
const openLayer = async () => {
  await settle();
  fireEvent.click(screen.getByText("Mở lớp"));
  await settle();
};

describe.each([
  { device: "desktop", width: 1440, isMobile: false },
  { device: "mobile", width: 390, isMobile: true },
])("V2StandardDrawer: Esc theo lớp ($device)", ({ width, isMobile }) => {
  beforeEach(() => {
    vi.restoreAllMocks();
    resetDrawerStack();
    vi.spyOn(viewportHook, "useViewport").mockReturnValue({
      width,
      height: 900,
      isMobile,
      isTablet: false,
      isDesktop: !isMobile,
    });
  });

  it.each(Object.keys(LAYERS))(
    "%s: Esc lần 1 chỉ đóng lớp trên, lần 2 mới tới drawer",
    async (name) => {
      const onLayerClose = vi.fn();
      const onDrawerClose = vi.fn();
      render(
        <Harness
          layer={LAYERS[name]}
          onLayerClose={onLayerClose}
          onDrawerClose={onDrawerClose}
        />,
      );
      await openLayer();
      const input = document.querySelector<HTMLInputElement>(
        'input[aria-label="Ô nhập"]',
      )!;
      fireEvent.change(input, { target: { value: "đang nhập" } });

      pressEscape();
      await settle();
      expect(onLayerClose).toHaveBeenCalledTimes(1);
      expect(onDrawerClose).not.toHaveBeenCalled();
      expect(screen.getByLabelText("Ô nhập")).toBe(input);
      expect(input.value).toBe("đang nhập");

      pressEscape();
      await settle();
      expect(onDrawerClose).toHaveBeenCalled();
    },
  );

  it("ô gợi ý: Esc lần 1 chỉ đóng danh sách, lần 2 mới tới drawer", async () => {
    const onDrawerClose = vi.fn();
    render(
      <V2StandardDrawer id="escape" open onClose={onDrawerClose} title="Drawer">
        <V2AutocompleteInput
          aria-label="Biển số"
          value=""
          onChange={vi.fn()}
          onSelect={vi.fn()}
          options={[{ value: "a", label: "51A-123.45" }]}
        />
      </V2StandardDrawer>,
    );
    await settle();
    const input = screen.getByLabelText("Biển số");
    fireEvent.focus(input);
    await settle();
    expect(screen.getByText("51A-123.45")).toBeInTheDocument();

    fireEvent.keyDown(input, { key: "Escape" });
    await settle();
    expect(screen.queryByText("51A-123.45")).toBeNull();
    expect(onDrawerClose).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: "Escape" });
    await settle();
    expect(onDrawerClose).toHaveBeenCalled();
  });

  it("hộp thoại từ chối đóng thì drawer cũng đứng yên", async () => {
    const onDrawerClose = vi.fn();
    render(
      <Harness
        locked
        layer={LAYERS["hộp thoại"]}
        onLayerClose={vi.fn()}
        onDrawerClose={onDrawerClose}
      />,
    );
    await openLayer();
    pressEscape();
    pressEscape();
    expect(onDrawerClose).not.toHaveBeenCalled();
  });
});
