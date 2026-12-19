import type { Meta, StoryObj } from "@storybook/react";
import { Boxes } from "lucide-react";
import "../../erpHome.locale";
import { GUIDE_FIXTURE } from "./ErpHomeGuideDrawer.fixture.data";
import { ErpHomeGuideDrawer } from "./ErpHomeGuideDrawer";

const meta: Meta<typeof ErpHomeGuideDrawer> = {
  title: "Modules/ErpHome/ErpHomeGuideDrawer",
  component: ErpHomeGuideDrawer,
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
type Story = StoryObj<typeof ErpHomeGuideDrawer>;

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
