import type { Meta, StoryObj } from "@storybook/react";

import { WorkflowThemeContext } from "./useWorkflowTheme";
import {
  ColumnHeaderCell,
  CornerHeaderCell,
  LaneHeaderBar,
} from "./WorkflowHeaderCells";
import { WORKFLOW_THEMES } from "./workflowTheme";

/** Ô góc, tiêu đề cột và thanh tên hàng xếp như trên sơ đồ. */
function HeaderCellsDemo({
  corner,
  column,
  lane,
  clickable,
}: {
  corner: string;
  column: string;
  lane: string;
  clickable: boolean;
}) {
  const action = clickable ? { href: "#" } : undefined;
  return (
    <WorkflowThemeContext.Provider value={WORKFLOW_THEMES.light}>
      <div className="inline-flex flex-col">
        <div className="flex">
          <CornerHeaderCell title={corner} style={{ width: 160, height: 48 }} />
          <ColumnHeaderCell
            title={column}
            action={action}
            style={{ width: 260, height: 48 }}
          />
        </div>
        <LaneHeaderBar
          title={lane}
          tone="rose"
          action={action}
          style={{ width: 160, height: 120 }}
        />
      </div>
    </WorkflowThemeContext.Provider>
  );
}

const meta: Meta<typeof HeaderCellsDemo> = {
  title: "Core/Workflow/WorkflowHeaderCells",
  component: HeaderCellsDemo,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof HeaderCellsDemo>;

export const PlainVi: Story = {
  args: {
    corner: "Đơn vị / Phòng ban",
    column: "Kế toán",
    lane: "Garage · CN Phổ Quang",
    clickable: false,
  },
};

export const ClickableVi: Story = {
  args: { ...PlainVi.args, clickable: true },
};

export const ClickableEn: Story = {
  args: {
    corner: "Unit / Department",
    column: "Accounting",
    lane: "Garage · Pho Quang branch",
    clickable: true,
  },
};
