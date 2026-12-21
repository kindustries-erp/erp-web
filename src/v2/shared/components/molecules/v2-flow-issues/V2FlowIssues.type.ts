import type { FlowIssue } from "@/v2/shared/api/flowResult";

export interface V2FlowIssuesProps {
  /** `issues` của `FlowResult`, hoặc `readFlowIssues(error)` khi lệnh bị từ chối. */
  issues: FlowIssue[];
  className?: string;
}
