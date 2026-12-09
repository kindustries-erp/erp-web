import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2TraceabilityDrawer } from "./V2TraceabilityDrawer";

function DemoDrawer() {
  const [open, setOpen] = React.useState(true);
  return (
    <div className="p-4">
      <V2Button onClick={() => setOpen(true)}>Mở Chứng từ liên kết</V2Button>
      <V2TraceabilityDrawer
        open={open}
        onClose={() => setOpen(false)}
        docCode="GR-PDV2610-0001"
        count={5}
      >
        <div className="p-6 border border-dashed border-border rounded-lg">
          <V2Text variant="body-sm" className="text-muted-fg">
            Khu vực hiển thị V2DocumentTraceability / DrawerDocumentTraceability
          </V2Text>
        </div>
      </V2TraceabilityDrawer>
    </div>
  );
}

const meta: Meta<typeof DemoDrawer> = {
  title: "Shared/Organisms/V2TraceabilityDrawer",
  component: DemoDrawer,
};

export default meta;

type Story = StoryObj<typeof DemoDrawer>;

export const Default: Story = {};
