import * as React from "react";
import { ArrowUpRight, ChevronDown, ChevronRight, Lock } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2EmptyState,
  V2Text,
} from "@/v2/shared/components";
import { V2OverviewCard } from "@/v2/shared/components/molecules/v2-overview-card";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useHomeIntentList } from "./HomeIntentList.hook";
import type { HomeIntentListProps } from "./HomeIntentList.type";

const STATUS_VARIANT = {
  available: "success",
  partial: "secondary",
  missing: "warning",
} as const;

/** Danh sách việc người dùng muốn làm; bung một câu để xem các bước và mở trang. */
export const HomeIntentList: React.FC<HomeIntentListProps> = (props) => {
  const { t } = useV2Translation();
  const {
    visible,
    total,
    collapsed,
    showAllIntents,
    expanded,
    toggle,
    focusRef,
  } = useHomeIntentList(props);

  if (visible.length === 0) {
    return (
      <V2EmptyState
        title={t(
          "v2.home.process.intentsEmpty",
          "Không tìm thấy việc nào khớp",
        )}
      />
    );
  }

  return (
    <div className="space-y-2">
      <ul className="grid list-none grid-cols-1 gap-2 p-0 xl:grid-cols-2">
        {visible.map((intent) => {
          const open = expanded.has(intent.id);
          const panelId = `home-intent-panel-${intent.id}`;
          return (
            <li
              key={intent.id}
              ref={intent.id === props.initialIntentId ? focusRef : undefined}
              data-testid={`home-intent-${intent.id}`}
            >
              <V2OverviewCard as="div" padding="sm" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <V2Button
                    type="button"
                    variant="ghost"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => toggle(intent.id)}
                    leftIcon={
                      open ? (
                        <ChevronDown className="h-4 w-4 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 shrink-0" />
                      )
                    }
                    className="h-auto min-h-8 flex-1 justify-start whitespace-normal p-0 text-left hover:bg-transparent"
                  >
                    <V2Text as="span" variant="body-sm" weight="medium">
                      {intent.question}
                    </V2Text>
                  </V2Button>
                  <V2Badge
                    variant={STATUS_VARIANT[intent.status]}
                    className="shrink-0"
                  >
                    {t(`v2.home.process.status.${intent.status}`)}
                  </V2Badge>
                </div>
                {open && (
                  <div id={panelId} className="space-y-3 pl-6">
                    {intent.steps.length > 0 && (
                      <ol className="list-decimal space-y-1.5 pl-4">
                        {intent.steps.map((step) => (
                          <li key={step}>
                            <V2Text as="span" variant="body-sm">
                              {step}
                            </V2Text>
                          </li>
                        ))}
                      </ol>
                    )}
                    {intent.workaround && (
                      <div className="rounded-md border border-border/60 bg-muted/40 p-2.5">
                        <V2Text as="p" variant="caption" weight="semibold">
                          {t(
                            "v2.home.process.workaround",
                            "Phần chưa làm được",
                          )}
                        </V2Text>
                        <V2Text as="p" variant="caption" color="muted">
                          {intent.workaround}
                        </V2Text>
                      </div>
                    )}
                    {intent.targets.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {intent.targets.map((target) =>
                          target.lockedReason ? (
                            <V2Button
                              key={target.key}
                              type="button"
                              variant="outline"
                              size="xs"
                              disabled
                              title={target.lockedReason}
                              leftIcon={<Lock className="h-3.5 w-3.5" />}
                            >
                              {target.label}
                            </V2Button>
                          ) : (
                            <V2Button
                              key={target.key}
                              asChild
                              variant="outline"
                              size="xs"
                            >
                              <a
                                href={target.href}
                                onClick={(e) => {
                                  if (e.ctrlKey || e.metaKey || e.shiftKey)
                                    return;
                                  e.preventDefault();
                                  target.onOpen();
                                }}
                              >
                                {t("v2.home.process.openTarget", {
                                  title: target.label,
                                })}
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            </V2Button>
                          ),
                        )}
                      </div>
                    )}
                  </div>
                )}
              </V2OverviewCard>
            </li>
          );
        })}
      </ul>
      {collapsed && (
        <V2Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={showAllIntents}
          data-testid="home-intent-show-all"
        >
          {t("v2.home.process.intentsShowAll", { count: total })}
        </V2Button>
      )}
    </div>
  );
};
