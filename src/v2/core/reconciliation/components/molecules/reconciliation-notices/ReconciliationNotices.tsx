import type * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Button,
  V2FlowIssues,
} from "@/v2/shared/components";
import type { FlowIssue } from "@/v2/shared/api/flowResult";

export interface ReconciliationNoticesProps {
  conflict: boolean;
  onReload: () => void;
  reloading: boolean;
  /** Số hàng nháp vừa phải chuyển chỗ sau khi lấy số liệu mới. */
  moved: number;
  isMobile: boolean;
  canUpdate: boolean;
  issues: FlowIssue[];
  k: (key: string, vars?: Record<string, unknown>) => string;
}

const BAR = "mx-3 mt-2 rounded-md px-3 py-2";

export const ReconciliationNotices: React.FC<ReconciliationNoticesProps> = ({
  k,
  ...props
}) => (
  <>
    {props.conflict && (
      <div className="flex flex-wrap items-center gap-2 pr-3">
        <V2AlertBanner className={`${BAR} min-w-0 flex-1`}>
          {k("page.conflict")}
        </V2AlertBanner>
        <V2Button
          size="sm"
          className="mt-2"
          isLoading={props.reloading}
          onClick={props.onReload}
        >
          {k("page.conflictReload")}
        </V2Button>
      </div>
    )}
    {props.moved > 0 && (
      <V2AlertBanner tone={V2AlertBannerTone.WARNING} className={BAR}>
        {k("page.moved", { count: props.moved })}
      </V2AlertBanner>
    )}
    {(props.isMobile || !props.canUpdate) && (
      <V2AlertBanner tone={V2AlertBannerTone.WARNING} className={BAR}>
        {k(props.canUpdate ? "page.mobileHint" : "page.readOnly")}
      </V2AlertBanner>
    )}
    {props.issues.length > 0 && (
      <div className="mx-3 mt-2">
        <V2FlowIssues issues={props.issues} />
      </div>
    )}
  </>
);
ReconciliationNotices.displayName = "ReconciliationNotices";
