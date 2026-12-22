import * as React from "react";
import { Plus } from "lucide-react";

import { cn } from "@/v2/shared/utils/cn";
import { V2_DRAWER_FOCUS_RING_CLASS } from "@/v2/shared/utils/v2FocusRing";
import { V2Button } from "../../atoms/v2-button";
import type { V2CreatableFieldProps } from "./V2CreatableField.type";

/**
 * Ô chọn có nút + tạo mới đứng trước: bấm + mở form tạo bản ghi mới (khách hàng, bên bảo hiểm…), tạo xong
 * nơi dùng tự chọn bản ghi đó. Không có `onCreate` thì chỉ hiện ô chọn.
 */
export const V2CreatableField = React.forwardRef<
  HTMLDivElement,
  V2CreatableFieldProps
>(
  (
    { className, children, onCreate, createLabel, createDisabled, ...props },
    ref,
  ) => (
    <div
      ref={ref}
      className={cn("flex min-w-0 items-center gap-1.5", className)}
      {...props}
    >
      {onCreate && (
        <V2Button
          type="button"
          variant="outline"
          aria-label={createLabel}
          title={createLabel}
          disabled={createDisabled}
          onClick={onCreate}
          className={cn(
            "size-10 shrink-0 p-0 shadow-none sm:size-8",
            V2_DRAWER_FOCUS_RING_CLASS,
          )}
        >
          <Plus className="size-4" />
        </V2Button>
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  ),
);
V2CreatableField.displayName = "V2CreatableField";
