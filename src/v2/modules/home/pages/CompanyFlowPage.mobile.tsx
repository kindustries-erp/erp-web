import * as React from "react";
import { ArrowUpRight } from "lucide-react";
import {
  activateOnPlainClick,
  WorkflowCardOverlay,
  type WorkflowCardActions,
} from "@/v2/core/workflow";
import { V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type { CompanyFlowGroup } from "./CompanyFlowPage.hook";

export interface CompanyFlowPageMobileProps {
  groups: CompanyFlowGroup[];
  actions: WorkflowCardActions;
}

/** Bản điện thoại: cùng các hàng của sơ đồ, mỗi phòng ban hoặc đơn vị con là một nhóm. */
export const CompanyFlowPageMobile: React.FC<CompanyFlowPageMobileProps> = ({
  groups,
  actions,
}) => (
  <div
    className="min-h-0 flex-1 space-y-4 overflow-y-auto"
    data-testid="company-flow-list"
  >
    {groups.map((group) => (
      <section key={group.id} aria-label={group.title}>
        <V2Text
          as="h2"
          variant="caption"
          color="muted"
          weight="semibold"
          className="mb-1.5 uppercase"
        >
          {group.action ? (
            <a
              href={group.action.href}
              aria-label={group.action.label}
              onClick={(event) => activateOnPlainClick(event, group.action!)}
              className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
            >
              {group.title}
              <ArrowUpRight aria-hidden className="h-3 w-3" />
            </a>
          ) : (
            group.title
          )}
        </V2Text>
        <ul className="list-none space-y-1.5 p-0">
          {group.rows.map((row) => {
            const action = actions[row.id];
            const Icon = action?.icon;
            return (
              <li
                key={row.id}
                aria-disabled={action?.locked || undefined}
                className={cn(
                  "relative flex min-h-12 items-center gap-3 rounded-md border border-border bg-card py-2 pl-3 pr-8",
                  action?.locked && "cursor-not-allowed opacity-50",
                )}
              >
                {Icon && (
                  <Icon size={18} className="shrink-0 text-muted-foreground" />
                )}
                <V2Text as="span" variant="body-sm" weight="medium">
                  {row.label}
                </V2Text>
                {action && (
                  <WorkflowCardOverlay title={row.label} action={action} />
                )}
              </li>
            );
          })}
        </ul>
      </section>
    ))}
  </div>
);
