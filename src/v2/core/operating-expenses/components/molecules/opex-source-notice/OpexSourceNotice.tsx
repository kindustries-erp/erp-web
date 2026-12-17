import * as React from "react";
import { Info, Lock } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";

export enum OpexNoticeTone {
  INFO = "info",
  LOCKED = "locked",
}

export interface OpexSourceNoticeProps {
  tone: OpexNoticeTone;
  children: React.ReactNode;
  className?: string;
}

const TONE: Record<OpexNoticeTone, string> = {
  [OpexNoticeTone.INFO]:
    "border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  [OpexNoticeTone.LOCKED]: "border-border bg-muted text-muted-foreground",
};

/** Ghi chú nguồn dòng trong drawer: dòng chép từ V1 trước đây (không còn đồng bộ) hoặc dòng khóa vì sinh từ phiếu chi. */
export const OpexSourceNotice: React.FC<OpexSourceNoticeProps> = ({
  tone,
  children,
  className,
}) => {
  const Icon = tone === OpexNoticeTone.LOCKED ? Lock : Info;
  return (
    <div
      role="note"
      data-testid={`opex-notice-${tone}`}
      className={cn(
        "flex items-start gap-2 rounded-xl border px-3 py-2.5",
        TONE[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <V2Text variant="body-sm" className="text-inherit">
        {children}
      </V2Text>
    </div>
  );
};
