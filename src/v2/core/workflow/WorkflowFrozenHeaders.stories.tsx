import type { Meta, StoryObj } from "@storybook/react";
import { ReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { WorkflowThemeContext } from "./useWorkflowTheme";
import { WorkflowFrozenHeaders } from "./WorkflowFrozenHeaders";
import { WORKFLOW_THEMES } from "./workflowTheme";
import type { WorkflowCanvasDefinition } from "./workflowTypes";

const text = (fallback: string) => ({ key: fallback, fallback });

const buildCanvas = (labels: {
  corner: string;
  columns: string[];
  lanes: string[];
}) =>
  ({
    id: "demo",
    title: text("demo"),
    description: text("demo"),
    corner: { x: 0, y: 0, width: 160, height: 48, title: text(labels.corner) },
    columns: labels.columns.map((title, index) => ({
      id: `col-${index}`,
      title: text(title),
      x: 160 + index * 260,
      y: 0,
      width: 260,
      height: 700,
    })),
    lanes: labels.lanes.map((title, index) => ({
      id: `lane-${index}`,
      title: text(title),
      tone: index ? "teal" : "rose",
      x: 0,
      y: 60 + index * 220,
      width: 160 + labels.columns.length * 260,
      height: 200,
      headerSide: "left",
      headerWidth: 160,
    })),
    nodes: [],
    edges: [],
  }) as unknown as WorkflowCanvasDefinition;

/** Sơ đồ đã cuộn xuống và sang phải: tên cột dính mép trên, tên hàng dính mép trái. */
function FrozenDemo({ canvas }: { canvas: WorkflowCanvasDefinition }) {
  return (
    <WorkflowThemeContext.Provider value={WORKFLOW_THEMES.light}>
      <div className="h-80 w-[640px] border border-border">
        <ReactFlow
          nodes={[]}
          edges={[]}
          defaultViewport={{ x: -220, y: -120, zoom: 1 }}
          proOptions={{ hideAttribution: true }}
        >
          <WorkflowFrozenHeaders
            canvas={canvas}
            t={(_key, fallback) => fallback}
            headerActions={{ "col-1": { href: "#" }, "lane-0": { href: "#" } }}
          />
        </ReactFlow>
      </div>
    </WorkflowThemeContext.Provider>
  );
}

const meta: Meta<typeof FrozenDemo> = {
  title: "Core/Workflow/WorkflowFrozenHeaders",
  component: FrozenDemo,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof FrozenDemo>;

export const ScrolledVi: Story = {
  args: {
    canvas: buildCanvas({
      corner: "Đơn vị / Phòng ban",
      columns: ["Kinh doanh", "Mua hàng", "Kế toán"],
      lanes: ["Garage · CN Phổ Quang", "VinFast · CN Đào Trí"],
    }),
  },
};

export const ScrolledEn: Story = {
  args: {
    canvas: buildCanvas({
      corner: "Unit / Department",
      columns: ["Sales", "Purchasing", "Accounting"],
      lanes: ["Garage · Pho Quang", "VinFast · Dao Tri"],
    }),
  },
};
