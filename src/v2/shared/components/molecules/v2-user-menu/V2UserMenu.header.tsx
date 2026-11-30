import * as React from "react";
import { cn } from "@/shared/utils";
import {
  V2_IDENTITY_SIZE_CLASS,
  V2_IDENTITY_TEXT_SIZE_CLASS,
} from "@/v2/shared/constants";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";

export interface V2UserMenuProfileHeaderProps {
  initials: string;
  displayName: string;
  email?: string;
  nameVariant?: "caption" | "body-sm";
  nameWeight?: "medium" | "semibold";
}

export const V2UserMenuProfileHeader: React.FC<
  V2UserMenuProfileHeaderProps
> = ({
  initials,
  displayName,
  email,
  nameVariant = "caption",
  nameWeight = "medium",
}) => (
  <>
    <div
      className={cn(
        "bg-primary rounded-full flex items-center justify-center text-primary-fg font-semibold shrink-0 shadow-xs",
        V2_IDENTITY_SIZE_CLASS,
        V2_IDENTITY_TEXT_SIZE_CLASS,
      )}
    >
      {initials}
    </div>
    <div className="min-w-0 flex-1">
      <V2Text as="p" variant={nameVariant} weight={nameWeight} truncate>
        {displayName}
      </V2Text>
      {email && (
        <V2Text
          as="p"
          variant="caption"
          color="muted"
          truncate
          className={nameVariant === "caption" ? "text-[10px]" : undefined}
        >
          {email}
        </V2Text>
      )}
    </div>
  </>
);
