import * as React from "react";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components";
import { Globe } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";

export interface V2AuthLocaleToggleProps {
  className?: string;
}

export const V2AuthLocaleToggle: React.FC<V2AuthLocaleToggleProps> = ({
  className = "",
}) => {
  const { locale, setLocale, t } = useV2Translation();

  const handleToggle = () => {
    setLocale(locale === "vi" ? "en" : "vi");
  };

  const title =
    locale === "vi"
      ? t("v2.auth.switchLanguageEn")
      : t("v2.auth.switchLanguageVi");

  return (
    <V2Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleToggle}
      title={title}
      aria-label={title}
      leftIcon={<V2Icon icon={Globe} size={14} />}
      className={cn(
        "h-8 rounded-lg border-border bg-surface/90 px-2.5 text-muted-foreground shadow-sm hover:bg-surface-hover hover:text-foreground",
        className,
      )}
    >
      <V2Text
        as="span"
        variant="caption"
        weight="semibold"
        className="text-current"
      >
        {locale === "vi" ? "VI" : "EN"}
      </V2Text>
    </V2Button>
  );
};

V2AuthLocaleToggle.displayName = "V2AuthLocaleToggle";
