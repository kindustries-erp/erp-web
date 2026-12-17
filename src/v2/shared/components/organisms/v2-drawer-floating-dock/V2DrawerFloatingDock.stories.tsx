import type { Meta, StoryObj } from "@storybook/react";
import * as React from "react";
import { useV2DrawerDockStore } from "@/v2/shared/stores/useV2DrawerDockStore";
import { V2DrawerFloatingDock } from "./V2DrawerFloatingDock";

const meta: Meta<typeof V2DrawerFloatingDock> = {
  title: "Components/Organisms/V2DrawerFloatingDock",
  component: V2DrawerFloatingDock,
};

export default meta;
type Story = StoryObj<typeof V2DrawerFloatingDock>;

function DockStoryHarness({ count = 1 }: { count?: number }) {
  React.useEffect(() => {
    const store = useV2DrawerDockStore.getState();
    store.resetDock();
    for (let i = 1; i <= count; i += 1) {
      store.upsertEntry({
        id: `story-drawer-${i}`,
        title: `Đề nghị mua #PR-00${i}`,
        source: "v2",
        hostInstanceId: "garage-procurement",
        isMinimized: true,
        isPinned: false,
        isFullscreen: false,
        customWidthPx: null,
        minimizedAt: i * 1000,
        restore: () => {},
        close: () => {},
        togglePin: () => {},
      });
    }
    return () => useV2DrawerDockStore.getState().resetDock();
  }, [count]);

  return (
    <div className="h-40 w-full">
      <V2DrawerFloatingDock />
    </div>
  );
}

export const SingleMinimized: Story = {
  render: () => <DockStoryHarness count={1} />,
};

export const MultipleMinimized: Story = {
  render: () => <DockStoryHarness count={2} />,
};
