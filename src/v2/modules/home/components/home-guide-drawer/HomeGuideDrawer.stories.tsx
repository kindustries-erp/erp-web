import type { Meta, StoryObj } from "@storybook/react";
import { Boxes } from "lucide-react";
import "../../home.locale";
import { GUIDE_FIXTURE } from "./HomeGuideDrawer.fixture.data";
import { HomeGuideDrawer } from "./HomeGuideDrawer";

const meta: Meta<typeof HomeGuideDrawer> = {
  title: "Modules/Home/HomeGuideDrawer",
  component: HomeGuideDrawer,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    guide: GUIDE_FIXTURE,
    action: { icon: Boxes, href: "#", onActivate: () => undefined },
    onClose: () => undefined,
    onSelectCard: () => undefined,
  },
};

export default meta;
type Story = StoryObj<typeof HomeGuideDrawer>;

export const Default: Story = {};

export const Locked: Story = {
  args: {
    action: {
      icon: Boxes,
      locked: true,
      lockedReason: "Bạn chưa có quyền mở trang này",
    },
  },
};

export const WithoutFlow: Story = {
  args: { guide: { ...GUIDE_FIXTURE, previous: [], next: [], flows: [] } },
};
