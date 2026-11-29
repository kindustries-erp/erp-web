import React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";

export interface GarageCasePayerCellProps {
  name: string | null | undefined;
  code?: string | null;
  className?: string;
}

/** Ô đối tượng thanh toán: tên đậm, mã nhỏ bên dưới; rỗng hiện "—". */
export function GarageCasePayerCell({
  name,
  code,
  className,
}: GarageCasePayerCellProps) {
  if (!name && !code) {
    return (
      <V2Text as="span" variant={null} color="faint" className="select-none">
        —
      </V2Text>
    );
  }
  return (
    <div className={cn("flex min-w-0 flex-col leading-tight", className)}>
      <V2Text
        as="span"
        variant={null}
        title={name ?? code ?? undefined}
        className="truncate text-xs font-semibold select-text"
      >
        {name ?? code}
      </V2Text>
      {name && code && (
        <V2Text
          as="span"
          variant={null}
          color="muted"
          className="truncate font-mono text-[11px] select-text"
        >
          {code}
        </V2Text>
      )}
    </div>
  );
}
