import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2AppContextMenu, triggerV2ContextMenu } from "./V2AppContextMenu";
import { V2ContextMenuSource } from "./V2AppContextMenu.type";

const meta: Meta<typeof V2AppContextMenu> = {
  title: "Components/Organisms/V2AppContextMenu",
  component: V2AppContextMenu,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof V2AppContextMenu>;

export const InteractiveDemo: Story = {
  render: () => (
    <div className="p-8 flex gap-3">
      <V2AppContextMenu />
      <V2Button
        type="button"
        variant="outline"
        onContextMenu={(e: React.MouseEvent) => {
          e.preventDefault();
          triggerV2ContextMenu(
            e.clientX,
            e.clientY,
            "purchasing",
            "Đơn mua hàng",
            undefined,
            V2ContextMenuSource.SIDEBAR,
          );
        }}
      >
        Chuột phải (Sidebar item)
      </V2Button>
      <V2Button
        type="button"
        variant="outline"
        onContextMenu={(e: React.MouseEvent) => {
          e.preventDefault();
          triggerV2ContextMenu(
            e.clientX,
            e.clientY,
            "purchasing",
            "Đơn mua hàng",
            undefined,
            V2ContextMenuSource.TABBAR,
          );
        }}
      >
        Right-click (Topbar tab)
      </V2Button>
    </div>
  ),
};
