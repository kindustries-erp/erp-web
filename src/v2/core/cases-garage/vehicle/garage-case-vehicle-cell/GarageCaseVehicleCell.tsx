import React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";

export interface GarageCaseVehicleCellProps {
  value: string | null | undefined;
  mono?: boolean;
  className?: string;
}

/** Ô một dòng text, rỗng hiện "—". */
export function GarageCaseVehicleCell({
  value,
  mono = false,
  className,
}: GarageCaseVehicleCellProps) {
  if (!value) {
    return (
      <V2Text as="span" variant={null} color="faint" className="select-none">
        —
      </V2Text>
    );
  }
  return (
    <V2Text
      as="span"
      variant={null}
      title={value}
      className={cn(
        "block truncate text-xs select-text",
        mono && "font-mono",
        className,
      )}
    >
      {value}
    </V2Text>
  );
}
