import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Tooltip } from "@/v2/shared/components/atoms/v2-tooltip";
import type { V2UserAvatarProps, V2UserAvatarSize } from "./V2UserAvatar.type";

const SIZE_CLASSES: Record<V2UserAvatarSize, string> = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
};

export function getUserAvatarInitials(
  name?: string | null,
  email?: string | null,
): string {
  const source = (name || email || "U").trim();
  const clean = source.replace(/@.*/, "").trim();
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return (clean.slice(0, 2) || "U").toUpperCase();
}

export const V2UserAvatar: React.FC<V2UserAvatarProps> = ({
  name,
  email,
  initials,
  avatarUrl,
  size = "sm",
  tooltip,
  stacked = false,
  className,
}) => {
  const displayInitials = initials || getUserAvatarInitials(name, email);

  const node = (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-primary-fg font-semibold select-none shadow-xs",
        SIZE_CLASSES[size],
        stacked && "ring-2 ring-background",
        className,
      )}
    >
      <V2Image
        src={avatarUrl}
        alt={name || email || displayInitials}
        className="h-full w-full object-cover"
        fallbackIcon={
          <V2Text
            as="span"
            variant="caption"
            weight="semibold"
            className="text-inherit leading-none"
          >
            {displayInitials}
          </V2Text>
        }
      />
    </span>
  );

  if (tooltip) {
    return (
      <V2Tooltip content={tooltip} side="bottom">
        {node}
      </V2Tooltip>
    );
  }

  return node;
};

V2UserAvatar.displayName = "V2UserAvatar";
