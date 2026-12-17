import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components/atoms";
import { V2BreadcrumbMenu } from "./V2BreadcrumbMenu";
import { V2BreadcrumbProps } from "./V2Breadcrumb.type";

export const V2Breadcrumb: React.FC<V2BreadcrumbProps> = ({
  items,
  separator,
  interactive = true,
  mobileMode = "last-only",
  className,
  ...props
}) => {
  if (!items || items.length === 0) return null;

  const isLastOnly = mobileMode === "last-only";

  const defaultSeparator = (
    <ChevronRight
      size={12}
      className="text-faint flex-shrink-0 opacity-50"
      aria-hidden="true"
    />
  );

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn(
        "v2-breadcrumb flex items-center gap-1.5 text-xs text-muted-fg dark:text-zinc-400 min-w-0 overflow-hidden select-none",
        className,
      )}
      {...props}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const ItemIcon = item.icon;
        const iconNode = ItemIcon ? (
          <V2Icon
            icon={ItemIcon}
            size={12}
            className={cn(
              "flex-shrink-0",
              isLast ? "text-primary opacity-90" : "opacity-65",
            )}
            aria-hidden="true"
          />
        ) : null;

        return (
          <React.Fragment key={`${item.label}-${index}`}>
            {index > 0 && (
              <span
                className={cn(
                  "flex-shrink-0",
                  isLastOnly && "hidden sm:inline-flex",
                )}
                aria-hidden="true"
              >
                {separator ?? defaultSeparator}
              </span>
            )}
            <div
              className={cn(
                "inline-flex items-center gap-1",
                isLast
                  ? "min-w-0 truncate"
                  : isLastOnly
                    ? "hidden sm:inline-flex shrink-0"
                    : "inline-flex shrink-0",
              )}
            >
              {item.menu ? (
                <V2BreadcrumbMenu
                  label={item.label}
                  menu={item.menu}
                  isCurrent={isLast}
                  icon={iconNode}
                />
              ) : isLast ? (
                <span
                  className="inline-flex items-center gap-1.5 min-w-0"
                  title={item.label}
                >
                  {iconNode}
                  <V2Text
                    variant="body-sm"
                    weight="semibold"
                    className="text-foreground dark:text-zinc-100 font-semibold truncate text-xs"
                    aria-current="page"
                  >
                    {item.label}
                  </V2Text>
                </span>
              ) : interactive && item.href ? (
                <V2Text
                  asChild
                  variant="body-sm"
                  className="inline-flex items-center gap-1 text-muted-fg hover:text-foreground truncate transition-colors text-xs"
                >
                  <a href={item.href} title={item.label}>
                    {iconNode}
                    <V2Text
                      as="span"
                      variant="body-sm"
                      className="text-inherit text-xs"
                    >
                      {item.label}
                    </V2Text>
                  </a>
                </V2Text>
              ) : interactive && item.onClick ? (
                <V2Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={item.onClick}
                  title={item.label}
                  className="h-auto p-0 gap-1 text-xs font-normal text-muted-fg dark:text-zinc-400 hover:text-foreground dark:hover:text-zinc-100 hover:bg-transparent truncate"
                >
                  {iconNode}
                  <V2Text
                    as="span"
                    variant="body-sm"
                    className="text-inherit text-xs"
                  >
                    {item.label}
                  </V2Text>
                </V2Button>
              ) : (
                <span
                  className="inline-flex items-center gap-1 cursor-default"
                  title={item.label}
                >
                  {iconNode}
                  <V2Text
                    variant="body-sm"
                    className="text-muted-fg/80 dark:text-zinc-400 truncate text-xs"
                  >
                    {item.label}
                  </V2Text>
                </span>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </nav>
  );
};
