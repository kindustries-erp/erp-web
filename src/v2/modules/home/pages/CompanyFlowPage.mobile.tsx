import * as React from "react";
import {
  WorkflowCardOverlay,
  type WorkflowCardActions,
} from "@/v2/core/workflow";
import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type { CompanyFlowRow } from "./CompanyFlowPage.hook";

export interface CompanyFlowPageMobileProps {
  rows: CompanyFlowRow[];
  actions: WorkflowCardActions;
}

/** Bản điện thoại: cùng các phân hệ của sơ đồ, xếp thành danh sách theo thứ tự dòng chảy. */
export const CompanyFlowPageMobile: React.FC<CompanyFlowPageMobileProps> = ({
  rows,
  actions,
}) => (
  <ol
    className="min-h-0 flex-1 list-none space-y-1.5 overflow-y-auto p-0"
    data-testid="company-flow-list"
  >
    {rows.map((row, index) => {
      const action = actions[row.id];
      const Icon = action?.icon;
      return (
        <li
          key={row.id}
          className={cn(
            "relative flex min-h-12 items-center gap-3 rounded-md border border-border bg-card py-2 pl-3 pr-8",
            action?.locked && "opacity-50",
          )}
        >
          <V2Text as="span" variant="caption" color="muted" className="w-5">
            {index + 1}
          </V2Text>
          {Icon && (
            <Icon size={18} className="shrink-0 text-muted-foreground" />
          )}
          <V2Text as="span" variant="body-sm" weight="medium">
            {row.label}
          </V2Text>
          {action && <WorkflowCardOverlay title={row.label} action={action} />}
        </li>
      );
    })}
  </ol>
);
