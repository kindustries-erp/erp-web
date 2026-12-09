import * as React from "react";
import { V2Divider } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";

export interface SpreadsheetCommandBarProps {
  /** Đầu dòng 1: tên bảng tính và trạng thái lưu. */
  start: React.ReactNode;
  /** Giữa dòng 1: toolbar định dạng (tự cuộn ngang khi hẹp). */
  toolbar: React.ReactNode;
  /** Cuối dòng 1: menu Tệp và nút Lưu. */
  end: React.ReactNode;
  /** Dòng 2: thanh công thức. */
  formula: React.ReactNode;
  className?: string;
}

/** Một khối lệnh duy nhất gồm 2 dòng cao 44px (bằng app navbar). */
export const SpreadsheetCommandBar: React.FC<SpreadsheetCommandBarProps> = ({
  start,
  toolbar,
  end,
  formula,
  className,
}) => (
  <div
    data-command-bar="true"
    className={cn(
      "shrink-0 rounded-xl border border-border bg-card shadow-xs",
      className,
    )}
  >
    <div data-command-row="main" className="flex h-11 items-center gap-2 px-2">
      <div className="flex shrink-0 items-center gap-2">{start}</div>
      <V2Divider orientation="vertical" className="h-5" />
      <div className="min-w-0 flex-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {toolbar}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">{end}</div>
    </div>
    <V2Divider orientation="horizontal" />
    <div data-command-row="formula" className="h-11">
      {formula}
    </div>
  </div>
);
SpreadsheetCommandBar.displayName = "SpreadsheetCommandBar";
