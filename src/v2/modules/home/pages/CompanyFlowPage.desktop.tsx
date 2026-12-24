import * as React from "react";
import {
  WorkflowCanvas,
  WorkflowCanvasVariant,
  type WorkflowCanvasDefinition,
  type WorkflowCardActions,
  type WorkflowHeaderActions,
} from "@/v2/core/workflow";
import { useHomeCanvasT } from "../hooks/useHomeCanvasT";

export interface CompanyFlowPageDesktopProps {
  canvas: WorkflowCanvasDefinition;
  actions: WorkflowCardActions;
  /** Tên cột, tên hàng bấm được để mở quy trình chi tiết. */
  headerActions?: WorkflowHeaderActions;
}

/** Sơ đồ toàn công ty trên desktop: canvas chạy trái sang phải, hòa vào trang. */
export const CompanyFlowPageDesktop: React.FC<CompanyFlowPageDesktopProps> = ({
  canvas,
  actions,
  headerActions,
}) => {
  const t = useHomeCanvasT();
  return (
    <div
      className="flex min-h-0 flex-1 flex-col"
      data-testid="company-flow-canvas"
    >
      <WorkflowCanvas
        canvas={canvas}
        t={t}
        cardActions={actions}
        headerActions={headerActions}
        fit="width"
        variant={WorkflowCanvasVariant.SEAMLESS}
      />
    </div>
  );
};
