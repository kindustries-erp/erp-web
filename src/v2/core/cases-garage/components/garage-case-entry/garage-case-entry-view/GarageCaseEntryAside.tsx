import type * as React from "react";
import { V2Stack } from "@/v2/shared/components";

/** Cột phụ bên phải của một hàng (từ `xl`); drawer không dùng cột phải để bảng hạng mục trải hết chiều ngang. */
export const GarageCaseEntryAside = ({
  children,
}: {
  children?: React.ReactNode;
}) =>
  children ? (
    <V2Stack
      gap="sm"
      className="min-w-0 xl:w-[22rem] xl:flex-none xl:[&>*:last-child]:flex-1"
    >
      {children}
    </V2Stack>
  ) : null;
