import * as React from "react";
import { cn } from "@/shared/utils";
import {
  V2_IDENTITY_SIZE_CLASS,
  V2_IDENTITY_TEXT_SIZE_CLASS,
} from "@/v2/shared/constants";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2UserAvatar } from "@/v2/shared/components/atoms/v2-user-avatar";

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
    <V2UserAvatar
      initials={initials}
      className={cn(V2_IDENTITY_SIZE_CLASS, V2_IDENTITY_TEXT_SIZE_CLASS)}
    />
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
          className={nameVariant === "caption" ? "text-2xs" : undefined}
        >
          {email}
        </V2Text>
      )}
    </div>
  </>
);
