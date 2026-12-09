import type { Meta, StoryObj } from "@storybook/react";
import {
  ExternalLink,
  X,
  ArrowRight,
  XCircle,
} from "@/v2/shared/components/atoms/v2-icon";
import { V2ContextMenu } from "./V2ContextMenu";

const meta: Meta<typeof V2ContextMenu> = {
  title: "Components/Molecules/V2ContextMenu",
  component: V2ContextMenu,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof V2ContextMenu>;

export const SidebarItemMenu: Story = {
  args: {
    position: { x: 120, y: 120 },
    onClose: () => {},
    groups: [
      {
        id: "open",
        items: [
          {
            id: "open-new-tab",
            label: "Mở trong tab mới",
            icon: ExternalLink,
            onClick: () => {},
          },
        ],
      },
    ],
  },
};

export const TopbarTabMenu: Story = {
  args: {
    position: { x: 240, y: 36 },
    onClose: () => {},
    groups: [
      {
        id: "open",
        items: [
          {
            id: "open-new-tab",
            label: "Mở trong tab mới / Open in new tab",
            icon: ExternalLink,
            onClick: () => {},
          },
        ],
      },
      {
        id: "close",
        items: [
          {
            id: "close-tab",
            label: "Đóng tab này / Close tab",
            icon: X,
            onClick: () => {},
          },
          {
            id: "close-right",
            label: "Đóng tab bên phải / Close tabs to right",
            icon: ArrowRight,
            disabled: true,
            onClick: () => {},
          },
          {
            id: "close-others",
            label: "Đóng các tab khác / Close other tabs",
            icon: XCircle,
            onClick: () => {},
          },
        ],
      },
    ],
  },
};

/** Mục có phím tắt (`shortcut`) canh phải, kiểu menu chuột phải của bảng tính. */
export const WithShortcuts: Story = {
  args: {
    position: { x: 160, y: 120 },
    onClose: () => {},
    groups: [
      {
        id: "clipboard",
        items: [
          { id: "cut", label: "Cắt", shortcut: "Ctrl+X", onClick: () => {} },
          {
            id: "copy",
            label: "Sao chép",
            shortcut: "Ctrl+C",
            onClick: () => {},
          },
          {
            id: "paste-values",
            label: "Dán giá trị",
            shortcut: "Ctrl+Shift+V",
            onClick: () => {},
          },
        ],
      },
      {
        id: "clear",
        items: [
          {
            id: "clear",
            label: "Xóa nội dung",
            shortcut: "Del",
            onClick: () => {},
          },
        ],
      },
    ],
  },
};
